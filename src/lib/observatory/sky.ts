import { mulberry32 } from '#lib/life.js';
import { currentTheme, observeTheme } from '#lib/theme.js';

const tau = Math.PI * 2;

function chart(ctx: CanvasRenderingContext2D, width: number, height: number) {
	const random = mulberry32(1300);
	const paper = currentTheme() === 'light';
	const gold = paper ? '#823f28' : '#e1bd78';
	const light = paper ? '#572518' : '#ffebc4';
	const span = Math.min(width, height * 2);
	const compact = width < 560 || (width < 760 && height > 560);
	ctx.clearRect(0, 0, width, height);

	function star(x: number, y: number, r: number) {
		ctx.fillStyle = light;
		ctx.beginPath();
		ctx.arc(x, y, r, 0, tau);
		ctx.fill();
		if (r < 1.05) return;
		const radius = r * 10;
		const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
		glow.addColorStop(0, gold + '80');
		glow.addColorStop(0.22, gold + '20');
		glow.addColorStop(0.53, gold + '07');
		glow.addColorStop(1, gold + '00');
		ctx.fillStyle = glow;
		ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
		ctx.fillStyle = light;
		ctx.beginPath();
		for (let i = 0; i < 8; i++) {
			const d = i % 2 ? 0.6 : i % 4 ? r * 5 : r * 3.5;
			ctx.lineTo(x + d * Math.cos(i * tau / 8), y + d * Math.sin(i * tau / 8));
		}
		ctx.fill();
	}

	ctx.strokeStyle = gold;
	ctx.lineWidth = 0.7;
	for (const side of [-1, 1]) {
		ctx.save();
		ctx.translate(width / 2, height * 0.48);
		ctx.scale(side, 1);
		ctx.rotate(-0.28);
		for (let i = 0; i < 3; i++) {
			ctx.globalAlpha = [0.18, 0.095, 0.13][i];
			ctx.setLineDash(i === 2 ? [1.5, 5] : []);
			ctx.beginPath();
			ctx.ellipse(0, 0, width * 0.77, span * [0.204, 0.209, 0.237][i], 0, 0, tau);
			ctx.stroke();
		}
		ctx.restore();
	}

	const mask = ctx.createLinearGradient(0, 0, width, 0);
	mask.addColorStop(0, gold);
	mask.addColorStop(compact ? 0.5 : 0.29, gold + '00');
	if (!compact) {
		mask.addColorStop(0.71, gold + '00');
		mask.addColorStop(1, gold);
	}
	ctx.globalAlpha = 1;
	ctx.globalCompositeOperation = 'destination-in';
	ctx.fillStyle = mask;
	ctx.fillRect(0, 0, width, height);
	ctx.globalCompositeOperation = 'source-over';
	const count = width * height / 660;
	for (let i = 0; i < count; i++) {
		const x = random() * width;
		const y = random() * height;
		const edge = Math.abs(x / width - 0.5) * 2;
		const strength = !compact && edge < 0.25 && y < height * 0.24 ? 0.22 : 0.55 + edge * 0.45;
		ctx.globalAlpha = (0.12 + random() ** 2 * 0.7) * strength;
		star(x, y, 0.3 + random() ** 5 * 0.7 + (random() > 0.989 ? 0.87 : 0));
	}

	if (compact) return;
	function constellation(x: number, y: number, points: number[][]) {
		ctx.globalAlpha = 0.29;
		ctx.beginPath();
		for (const [u, v] of points) ctx.lineTo(x + u * span, y + v * span);
		ctx.stroke();
		ctx.globalAlpha = 0.9;
		for (const [u, v, r] of points) star(x + u * span, y + v * span, r);
	}
	constellation(width * 0.077, height * 0.135, [
		[0, 0.043, 0.9], [0.035, 0, 1.7], [0.08, 0.014, 0.95], [0.105, -0.018, 1.2], [0.16, 0.026, 0.8]
	]);
	constellation(width * 0.783, height * 0.146, [
		[0, 0.03, 0.6], [0.047, 0.007, 1.6], [0.079, 0.016, 0.85], [0.092, -0.012, 1.1],
		[0.125, -0.025, 0.93], [0.139, -0.001, 1.4], [0.104, 0.012, 0.87], [0.092, -0.012, 0.6]
	]);
}

export function sky(canvas: HTMLCanvasElement) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	const draw = () => {
		const { clientWidth: width, clientHeight: height } = canvas;
		if (!width || !height) return;
		const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4000000 / (width * height)));
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
		ctx.scale(ratio, ratio);
		chart(ctx, width, height);
	};
	const size = new ResizeObserver(draw);
	size.observe(canvas);
	const stopTheme = observeTheme(draw);
	return () => {
		stopTheme();
		size.disconnect();
	};
}
