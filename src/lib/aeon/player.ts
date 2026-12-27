import { createGlSurface } from '#lib/shaders/native-surface.js';
import { observePixelSize } from '#lib/pixel-size.js';
import { currentTheme, observeTheme } from '#lib/theme.js';
import { scene } from './scene.js';
import { createView } from './view.js';
import { createInk } from './ink.js';
import { createSimulation } from './simulation.js';

export async function createPlayer(
	host: HTMLElement,
	signal: AbortSignal,
	setPlaying: (running: boolean) => void,
	lost: () => void
) {
	const simulation = await createSimulation(signal);
	const camera = createView(simulation);
	const ink = () => {
		signal.throwIfAborted();
		return createInk(simulation, camera);
	};
	let stage = await createGlSurface(
		{ powerPreference: 'high-performance', alpha: false },
		(ctx) => scene(ctx, simulation, camera),
		signal
	).catch(ink);
	let running = true;
	let light = currentTheme() === 'light';
	let frame = 0;
	let previous = 0;
	let pointer: number | null = null;
	let pressed = 0;
	const { hand } = simulation;

	function render(now: number) {
		frame = 0;
		if (pointer !== null) hand.pull = Math.min(1, Math.max(0, (now - pressed - 100) / 160));
		const elapsed = previous ? Math.min(0.06, (now - previous) / 1000) : 0;
		previous = now;
		try {
			if (running && elapsed > 0) simulation.advance(elapsed);
			stage.draw(light);
		} catch (error) {
			if (import.meta.env.DEV) console.warn('Aeon playback failed', error);
			recover();
			return;
		}
		if (running) schedule();
	}

	function schedule() {
		if (!signal.aborted && !document.hidden && !frame) frame = requestAnimationFrame(render);
	}

	function toggle() {
		running = !running;
		setPlaying(running);
		previous = 0;
		schedule();
	}

	function reset() {
		release();
		simulation.reset();
		previous = 0;
		schedule();
	}

	function point(event: PointerEvent) {
		const rect = host.getBoundingClientRect();
		camera.point((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
	}

	function press(event: PointerEvent) {
		if (pointer !== null || event.button !== 0) return;
		host.setPointerCapture(event.pointerId);
		pointer = event.pointerId;
		pressed = performance.now();
		point(event);
		simulation.splash();
		if (!running) toggle();
	}

	function release() {
		pointer = null;
		hand.pull = 0;
	}

	function scatter() {
		camera.point(0.5, 0.5);
		simulation.splash();
		if (!running) toggle();
	}

	function fit() {
		try {
			if (camera.resize(stage.canvas, host.clientWidth, host.clientHeight)) stage.fit();
			schedule();
		} catch {
			recover();
		}
	}

	function recover() {
		if (stage.backend !== 'webgl2') return lost();
		try {
			const next = ink();
			stage.canvas.replaceWith(next.canvas);
			stage.dispose();
			stage = next;
			fit();
		} catch {
			lost();
		}
	}

	const stopObservingSize = observePixelSize(host, fit);
	const stopObservingTheme = observeTheme(() => {
		light = currentTheme() === 'light';
		schedule();
	});
	const dispose = () => {
		cancelAnimationFrame(frame);
		stopObservingSize();
		stopObservingTheme();
		stage.canvas.remove();
		stage.dispose();
	};
	signal.addEventListener('abort', dispose, { once: true });
	if (stage.backend === 'webgl2') stage.lost.addEventListener('abort', recover, { once: true, signal });
	document.addEventListener('visibilitychange', () => {
		previous = 0;
		if (document.hidden) {
			release();
			cancelAnimationFrame(frame);
			frame = 0;
		} else schedule();
	}, { signal });
	host.addEventListener('pointerdown', press, { signal });
	host.addEventListener('pointermove', (event) => {
		if (pointer === event.pointerId) point(event);
	}, { signal });
	host.addEventListener('lostpointercapture', (event) => {
		if (event.pointerId !== pointer) return;
		if (hand.pull > 0.75) simulation.splash(0.48);
		release();
	}, { signal });
	window.addEventListener('blur', release, { signal });
	host.append(stage.canvas);
	fit();
	return { toggle, reset, scatter };
}

export type Player = Awaited<ReturnType<typeof createPlayer>>;
