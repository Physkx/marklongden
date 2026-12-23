const TONE = {
	dark: { sepia: 0.5, contrast: 1.1, brightness: 0.9 },
	light: { sepia: 0.18, contrast: 0.96, brightness: 1.7 }
} as const;

export type ToneName = keyof typeof TONE;

export type Surface = {
	canvas: HTMLCanvasElement;
	ctx: CanvasRenderingContext2D;
};

export function toneFilter(theme: ToneName): string {
	const { sepia, contrast, brightness } = TONE[theme];
	return `grayscale(1) sepia(${sepia}) contrast(${contrast}) brightness(${brightness})`;
}

export function createSurface(canvas = document.createElement('canvas')): Surface | null {
	const ctx = canvas.getContext('2d');
	return ctx ? { canvas, ctx } : null;
}

function clamp01(v: number): number {
	return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function setSize(canvas: HTMLCanvasElement, width: number, height: number): void {
	if (canvas.width !== width) canvas.width = width;
	if (canvas.height !== height) canvas.height = height;
}

export function releaseSurface({ canvas }: Surface): void {
	canvas.width = 0;
	canvas.height = 0;
}

export function reset2d(ctx: CanvasRenderingContext2D): void {
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = 'source-over';
	ctx.filter = 'none';
	ctx.imageSmoothingEnabled = true;
}

function coverDraw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, W: number, H: number): void {
	const { naturalWidth: iw, naturalHeight: ih } = img;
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

export function tonePhoto(
	{ canvas, ctx }: Surface, photo: HTMLImageElement, theme: ToneName, width: number, height: number
): void {
	setSize(canvas, width, height);
	reset2d(ctx);
	ctx.clearRect(0, 0, width, height);
	if ('filter' in CanvasRenderingContext2D.prototype) {
		ctx.filter = toneFilter(theme);
		coverDraw(ctx, photo, width, height);
		ctx.filter = 'none';
	} else {
		coverDraw(ctx, photo, width, height);
		applyToneManual(ctx, theme, width, height);
	}
}
