<script lang="ts">
	import { onMount } from 'svelte';
	import { readRamp } from '#lib/shaders/palette.js';
	import { currentTheme, observeTheme } from '#lib/theme.js';
	import { observeActive } from '#lib/viewport-gate.js';

	const TONE = {
		dark: { sepia: 0.5, contrast: 1.1, brightness: 0.9 },
		light: { sepia: 0.18, contrast: 1.08, brightness: 1.08 }
	} as const;

	type ToneName = keyof typeof TONE;

	function toneFilter(t: ToneName): string {
		const { sepia, contrast, brightness } = TONE[t];
		return `grayscale(1) sepia(${sepia}) contrast(${contrast}) brightness(${brightness})`;
	}

	const REST = 0.03;
	const MAX_SIDE = 1024;
	const BURST_WAIT_MIN = 3;
	const BURST_WAIT_SPAN = 5;
	const BURST_DECAY = 1;
	const POINTER_COOLDOWN_MS = 1500;
	const FLASH_CHANCE = 1 / 8;
	const CHANNELS: readonly [string, string, string] = ['#ff0000', '#00ff00', '#0000ff'];

	type Surface = {
		canvas: HTMLCanvasElement;
		ctx: CanvasRenderingContext2D;
	};

	type Palette = {
		hairline: string;
		blocks: [string, string, string];
	};

	function nextWait(): number {
		return BURST_WAIT_MIN + Math.random() * BURST_WAIT_SPAN;
	}

	function clamp01(v: number): number {
		return v < 0 ? 0 : v > 1 ? 1 : v;
	}

	function surface(canvas = document.createElement('canvas')): Surface | null {
		const ctx = canvas.getContext('2d');
		return ctx ? { canvas, ctx } : null;
	}

	function coverDraw(
		ctx: CanvasRenderingContext2D,
		img: CanvasImageSource,
		iw: number,
		ih: number,
		W: number,
		H: number
	): void {
		const scale = Math.max(W / iw, H / ih);
		const sw = W / scale;
		const sh = H / scale;
		const sx = (iw - sw) * 0.5;
		const sy = (ih - sh) * 0.22;
		ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
	}

	function applyToneManual(ctx: CanvasRenderingContext2D, theme: ToneName, W: number, H: number): void {
		const { sepia, contrast, brightness } = TONE[theme];
		const img = ctx.getImageData(0, 0, W, H);
		const d = img.data;
		const s = 1 - sepia;
		const kr = 0.393 + 0.607 * s + (0.769 - 0.769 * s) + (0.189 - 0.189 * s);
		const kg = 0.349 - 0.349 * s + (0.686 + 0.314 * s) + (0.168 - 0.168 * s);
		const kb = 0.272 - 0.272 * s + (0.534 - 0.534 * s) + (0.131 + 0.869 * s);
		for (let i = 0; i < d.length; i += 4) {
			const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
			let r = kr * l;
			let g = kg * l;
			let b = kb * l;
			r = (r - 0.5) * contrast + 0.5;
			g = (g - 0.5) * contrast + 0.5;
			b = (b - 0.5) * contrast + 0.5;
			d[i] = Math.round(clamp01(r * brightness) * 255);
			d[i + 1] = Math.round(clamp01(g * brightness) * 255);
			d[i + 2] = Math.round(clamp01(b * brightness) * 255);
		}
		ctx.putImageData(img, 0, 0);
	}

	function reset2d(ctx: CanvasRenderingContext2D): void {
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = 'source-over';
		ctx.filter = 'none';
		ctx.imageSmoothingEnabled = true;
	}

	function readPalette(el: HTMLElement): Palette {
		const styles = getComputedStyle(el);
		const ramp = readRamp(el);
		const accent = styles.getPropertyValue('--accent').trim() || '#c7a65c';
		const accentStrong = styles.getPropertyValue('--accent-strong').trim() || accent;
		return {
			hairline: accentStrong,
			blocks: [ramp.stops[2] || accent, ramp.stops[3] || accent, accent]
		};
	}

	async function whenDecoded(img: HTMLImageElement): Promise<boolean> {
		try {
			await img.decode();
			return img.naturalWidth > 0;
		} catch {
			return false;
		}
	}

	type Props = {
		src: string;
		width: number;
		height: number;
		class?: string;
	};

	let { src, width, height, class: className = '' }: Props = $props();

	let ready = $state(false);
	let root: HTMLElement;
	let photo: HTMLImageElement;
	let output: HTMLCanvasElement;
	onMount(() => {
		const created = [surface(output), ...Array.from({ length: 5 }, () => surface())];
		if (!created.every((entry) => entry !== null)) return;
		const surfaces: readonly Surface[] = created;
		const [outSurface, srcSurface, red, green, blue, prevSurface] = surfaces;
		const { canvas: out, ctx: outCtx } = outSurface;
		const { canvas: src, ctx: srcCtx } = srcSurface;
		const { canvas: prev, ctx: prevCtx } = prevSurface;
		const channels: readonly [Surface, Surface, Surface] = [red, green, blue];

		let destroyed = false;
		let decoded = false;
		let announced = false;
		let frame = 0;
		let lastNow = 0;
		let restSkip = 0;
		let W = 0;
		let H = 0;
		let theme: ToneName = currentTheme();
		let palette = readPalette(root);
		let burst = 0;
		let nextBurstIn = nextWait();
		let flashLeft = 0;
		let pointerArmedAt = 0;

		function setSize(canvas: HTMLCanvasElement, w: number, h: number): void {
			if (canvas.width !== w) canvas.width = w;
			if (canvas.height !== h) canvas.height = h;
		}

		function resizeBuffers(): boolean {
			const dpr = Math.min(window.devicePixelRatio || 1, 3);
			const cssW = Math.max(1, root.clientWidth);
			const cssH = Math.max(1, root.clientHeight);
			let nextW = Math.round(cssW * dpr);
			let nextH = Math.round(cssH * dpr);
			const longer = Math.max(nextW, nextH);
			if (longer > MAX_SIDE) {
				const scale = MAX_SIDE / longer;
				nextW = Math.max(1, Math.round(nextW * scale));
				nextH = Math.max(1, Math.round(nextH * scale));
			}
			if (nextW === W && nextH === H) return false;
			W = nextW;
			H = nextH;
			for (const { canvas } of surfaces) setSize(canvas, W, H);
			reset2d(outCtx);
			return true;
		}

		function isolate(): void {
			for (let i = 0; i < 3; i++) {
				const { ctx } = channels[i];
				reset2d(ctx);
				ctx.clearRect(0, 0, W, H);
				ctx.drawImage(src, 0, 0);
				ctx.globalCompositeOperation = 'multiply';
				ctx.fillStyle = CHANNELS[i];
				ctx.fillRect(0, 0, W, H);
				ctx.globalCompositeOperation = 'source-over';
			}
		}

		function paintSource(): void {
			if (!decoded || W < 1 || H < 1) return;
			reset2d(srcCtx);
			srcCtx.clearRect(0, 0, W, H);
			const iw = photo.naturalWidth;
			const ih = photo.naturalHeight;
			if (!iw || !ih) return;

			if ('filter' in srcCtx) {
				srcCtx.filter = toneFilter(theme);
				coverDraw(srcCtx, photo, iw, ih, W, H);
				srcCtx.filter = 'none';
			} else {
				coverDraw(srcCtx, photo, iw, ih, W, H);
				applyToneManual(srcCtx, theme, W, H);
			}

			isolate();
			reset2d(prevCtx);
			prevCtx.drawImage(src, 0, 0);
		}

		function fireBurst(amount: number): void {
			burst = amount;
			nextBurstIn = nextWait();
			if (Math.random() < FLASH_CHANCE) {
				flashLeft = Math.random() < 0.5 ? 1 : 2;
			}
		}

		function render(k: number): void {
			const w = outCtx;
			reset2d(w);
			w.fillStyle = '#000';
			w.fillRect(0, 0, W, H);

			const split = k * 18 * (Math.random() < 0.3 ? 2 : 1);
			w.globalCompositeOperation = 'lighter';
			w.drawImage(channels[0].canvas, -split * (0.5 + Math.random() * 0.5), (Math.random() - 0.5) * split * 0.3);
			w.drawImage(channels[1].canvas, 0, 0);
			w.drawImage(channels[2].canvas, split * (0.5 + Math.random() * 0.5), (Math.random() - 0.5) * split * 0.3);
			w.globalCompositeOperation = 'source-over';

			const smearBands = Math.random() < k * 0.9 ? Math.floor(1 + k * 6) : 0;
			for (let s = 0; s < smearBands; s++) {
				const sy = Math.random() * H;
				const sh = 20 + Math.random() * 160 * k;
				w.globalAlpha = 0.55 + Math.random() * 0.4;
				w.drawImage(
					prev,
					0,
					sy,
					W,
					sh,
					(Math.random() - 0.5) * 30 * k,
					sy + (Math.random() - 0.5) * 40 * k,
					W,
					sh
				);
			}
			w.globalAlpha = 1;

			reset2d(prevCtx);
			prevCtx.drawImage(out, 0, 0);

			const slices = Math.floor(k * 14 * Math.random());
			for (let i = 0; i < slices; i++) {
				const y = Math.random() * H;
				const h = 2 + Math.random() * 60 * k;
				const dx = (Math.random() - 0.5) * 220 * k;
				w.drawImage(prev, 0, y, W, h, dx, y, W, h);
				if (Math.random() < 0.25) {
					w.fillStyle = palette.hairline;
					w.globalAlpha = 0.25;
					w.fillRect(0, y, W, 1.5);
					w.globalAlpha = 1;
				}
			}

			const blocks = Math.random() < k ? Math.floor(k * 10 * Math.random()) : 0;
			for (let b = 0; b < blocks; b++) {
				const bw = Math.min(W, 16 + Math.floor(Math.random() * 4) * 32);
				const bh = Math.min(H, 16 + Math.floor(Math.random() * 3) * 16);
				const bx = Math.floor((Math.random() * Math.max(1, W - bw)) / 16) * 16;
				const by = Math.floor((Math.random() * Math.max(1, H - bh)) / 16) * 16;
				if (Math.random() < 0.7) {
					w.drawImage(
						prev,
						bx,
						by,
						bw,
						bh,
						bx + (Math.random() - 0.5) * 120 * k,
						by + (Math.random() - 0.5) * 60 * k,
						bw,
						bh
					);
				} else {
					w.fillStyle = palette.blocks[Math.floor(Math.random() * 3)];
					w.globalAlpha = 0.85;
					w.fillRect(bx, by, bw, bh);
					w.globalAlpha = 1;
				}
			}

			const lines = Math.floor(k * 60);
			w.fillStyle = 'rgba(255,255,255,0.06)';
			for (let l = 0; l < lines; l++) {
				w.fillRect(Math.random() * W * 0.5, Math.random() * H, Math.random() * W * 0.6, 1);
			}
			if (burst > 0 && Math.random() < k * 0.5) {
				const ny = Math.random() * H;
				const nh = Math.min(4 + Math.random() * 30, Math.max(1, H - ny));
				const noiseH = Math.max(1, Math.ceil(nh));
				const noise = w.createImageData(W, noiseH);
				const data = noise.data;
				for (let p = 0; p < data.length; p += 4) {
					const v = Math.random() * 255;
					data[p] = v;
					data[p + 1] = v;
					data[p + 2] = v;
					data[p + 3] = 140;
				}
				w.putImageData(noise, 0, Math.floor(ny));
			}

			if (burst > 0 && Math.random() < k * 0.12) {
				const iy = Math.random() * H;
				const ih = 20 + Math.random() * 200;
				w.save();
				w.globalCompositeOperation = 'difference';
				w.fillStyle = '#fff';
				w.fillRect(0, iy, W, ih);
				w.restore();
			}

			if (flashLeft > 0) {
				w.save();
				w.globalCompositeOperation = 'difference';
				w.fillStyle = '#fff';
				w.fillRect(0, 0, W, H);
				w.restore();
				flashLeft -= 1;
			}

			reset2d(prevCtx);
			prevCtx.drawImage(out, 0, 0);

			if (!announced) {
				announced = true;
				ready = true;
			}
		}

		function tick(now: number): void {
			frame = requestAnimationFrame(tick);
			const dt = Math.min(0.1, (now - lastNow) / 1000);
			lastNow = now;

			nextBurstIn -= dt;
			if (nextBurstIn <= 0) fireBurst(0.55 + Math.random() * 0.45);
			burst = Math.max(0, burst - dt * BURST_DECAY);
			const k = REST + burst * 0.5;

			if (burst <= 0 && restSkip++ % 2 !== 0) return;

			render(k);
		}

		function start(): void {
			if (destroyed || frame || !decoded || !gate.isActive()) return;
			lastNow = performance.now();
			restSkip = 0;
			frame = requestAnimationFrame(tick);
		}

		function stop(): void {
			if (!frame) return;
			cancelAnimationFrame(frame);
			frame = 0;
		}

		function onPointerEnter(): void {
			const now = performance.now();
			if (now < pointerArmedAt) return;
			pointerArmedAt = now + POINTER_COOLDOWN_MS;
			fireBurst(1);
		}

		function onTheme(): void {
			const next = currentTheme();
			if (next === theme) return;
			theme = next;
			palette = readPalette(root);
			paintSource();
			fireBurst(1);
		}

		const resizeObserver = new ResizeObserver(() => {
			if (destroyed) return;
			if (resizeBuffers()) paintSource();
		});
		resizeObserver.observe(root);

		const gate = observeActive(root, (active) => (active ? start() : stop()), { threshold: 0 });
		const stopObservingTheme = observeTheme(onTheme);

		root.addEventListener('pointerenter', onPointerEnter, { passive: true });

		resizeBuffers();

		void whenDecoded(photo).then((ok) => {
			if (destroyed || !ok) return;
			decoded = true;
			paintSource();
			start();
		});

		return () => {
			destroyed = true;
			stop();
			resizeObserver.disconnect();
			gate.dispose();
			stopObservingTheme();
			root.removeEventListener('pointerenter', onPointerEnter);
			for (const { canvas } of surfaces) {
				canvas.width = 0;
				canvas.height = 0;
			}
		};
	});
</script>

<div
	class={['glitch-portrait', className]}
	bind:this={root}
	style:--tone-dark={toneFilter('dark')}
	style:--tone-light={toneFilter('light')}
>
	<img
		bind:this={photo}
		{src}
		{width}
		{height}
		alt=""
		fetchpriority="high"
	/>
	<canvas class="canvas-host" class:ready bind:this={output} aria-hidden="true"></canvas>
</div>

<style>
	.glitch-portrait {
		position: relative;
		width: 100%;
		height: 100%;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
		filter: var(--tone-dark);
	}

	:global(:root[data-theme='light']) img {
		filter: var(--tone-light);
	}

	.canvas-host {
		width: 100%;
		height: 100%;
		display: block;
		position: absolute;
		inset: 0;
		overflow: hidden;
		opacity: 0;
		transition: opacity 600ms ease;
		pointer-events: none;
	}

	.canvas-host.ready {
		opacity: 1;
	}
</style>
