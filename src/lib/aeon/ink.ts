import type { Simulation } from './simulation.js';
import type { View } from './view.js';

function pearl() {
	const image = document.createElement('canvas');
	image.width = image.height = 64;
	const brush = image.getContext('2d')!;
	const metal = brush.createRadialGradient(21, 46, 0, 32, 32, 32);
	metal.addColorStop(0, '#ffffff');
	metal.addColorStop(0.13, '#ffedc1');
	metal.addColorStop(0.29, '#f4a144');
	metal.addColorStop(0.74, '#452316');
	metal.addColorStop(0.94, '#ac6422');
	metal.addColorStop(1, '#ffe5ab');
	brush.fillStyle = metal;
	brush.beginPath();
	brush.arc(32, 32, 32, 0, Math.PI * 2);
	brush.fill();
	return image;
}

export function createInk(simulation: Simulation, camera: View) {
	const canvas = document.createElement('canvas');
	canvas.dataset.backend = '2d';
	const context = canvas.getContext('2d', { alpha: false });
	if (!context) throw new Error('Canvas unavailable');
	const ctx = context;
	const { curve, spray, echo } = simulation;
	const normals = new Float32Array(curve.length / 2);
	const tau = Math.PI * 2;
	const drop = pearl();

	function strands(time: number, paper: boolean) {
		for (let i = 0; i < curve.length; i += 4) {
			const next = (i + 4) % curve.length;
			const prev = (i + curve.length - 4) % curve.length;
			const dx = curve[next] - curve[prev];
			const dy = curve[next + 1] - curve[prev + 1];
			const length = Math.max(0.0001, Math.hypot(dx, dy));
			normals[i / 2] = -dy / length;
			normals[i / 2 + 1] = dx / length;
		}
		for (let j = 0; j < 72; j++) {
			const seed = j * 2.39996;
			const loose = j % 6 === 0;
			ctx.lineWidth = (loose ? 0.58 : 1.2 + j % 7 * 0.18) / camera.scale * Math.max(1, camera.scale / 440);
			ctx.strokeStyle = paper ? '#883419' : j % 4 ? '#d5802e' : '#ffe8be';
			ctx.globalAlpha = loose ? 0.43 : 0.1 + 0.15 * Math.sin(seed) ** 2;
			ctx.beginPath();
			for (let i = 0; i < curve.length; i += 8) {
				const t = tau * i / curve.length + time * 0.32;
				const a = seed + 3 * t - time * 1.2 + 0.71 * Math.sin(5 * t - 2.4 * time + 0.066 * j);
				const orbit = loose ? 0.069 * (1 + Math.sin(seed + 2 * t - time)) : 0;
				const radius = Math.cos(a) * (curve[i + 3] + orbit) * (1 + 0.11 * Math.cos(7 * t + a));
				ctx.lineTo(curve[i] + radius * normals[i / 2], curve[i + 1] + radius * normals[i / 2 + 1]);
			}
			ctx.closePath();
			ctx.stroke();
		}
	}

	function light(x: number, y: number, radius: number) {
		const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
		glow.addColorStop(0, '#ffffec');
		glow.addColorStop(0.06, '#ffdf9a');
		glow.addColorStop(0.34, '#ff912435');
		glow.addColorStop(1, '#fb7e0000');
		ctx.fillStyle = glow;
		ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
	}

	function draw(paper: boolean) {
		const { width, height } = canvas;
		const { scale, cos, sin } = camera;
		const { time } = simulation;
		ctx.resetTransform();
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = 'source-over';
		ctx.fillStyle = paper ? '#f6efdf' : '#070504';
		ctx.fillRect(0, 0, width, height);
		ctx.fillStyle = paper ? '#905025' : '#ffce8e';
		for (let i = 1; i <= 1200; i++) {
			ctx.globalAlpha = 0.14 + 0.36 * Math.sin(i + time * 0.45) ** 4;
			ctx.fillRect((i * 0.617193 % 1) * width, (i * i * 0.73222 % 1) * height, 1.2, 1.2);
		}
		ctx.setTransform(cos * scale, -sin * scale, -sin * scale, -cos * scale, width / 2, height / 2);
		ctx.globalCompositeOperation = paper ? 'multiply' : 'lighter';
		strands(time, paper);
		ctx.fillStyle = paper ? '#9e4a2f' : '#ffbf67';
		for (let i = 0; i < spray.length; i += 8) {
			const radius = Math.max(0.52 / scale, spray[i + 3]);
			const x = spray[i];
			const y = spray[i + 1];
			ctx.globalAlpha = 0.15 + 0.55 * spray[i + 6];
			if (radius * scale < 1.8) {
				ctx.fillRect(x, y, 1.5 * radius, 1.5 * radius);
			} else {
				ctx.globalAlpha = 0.68 + 0.32 * spray[i + 6];
				ctx.drawImage(drop, x - radius, y - radius, 2 * radius, 2 * radius);
			}
		}
		const age = time - echo.start;
		if (age < 1.6) {
			ctx.globalAlpha = (1 - age / 1.6) ** 2;
			ctx.strokeStyle = paper ? '#884426' : '#ffe1a4';
			ctx.lineWidth = 1.6 / scale;
			ctx.beginPath();
			ctx.arc(echo.x, echo.y, 1.6 * (1 - Math.exp(-age * 1.6)), 0, tau);
			ctx.stroke();
		}
		ctx.globalCompositeOperation = 'lighter';
		ctx.globalAlpha = 1;
		const beacon = camera.beacon();
		light(beacon.x, beacon.y, 0.17);
		ctx.resetTransform();
		ctx.globalCompositeOperation = 'source-over';
		const fade = ctx.createLinearGradient(0, 0, 0, height);
		const base = paper ? '#f6efdf' : '#070504';
		fade.addColorStop(0.1, base + 'f0');
		fade.addColorStop(0.23, base + '00');
		fade.addColorStop(0.76, base + '00');
		fade.addColorStop(0.91, base + 'f0');
		ctx.fillStyle = fade;
		ctx.fillRect(0, 0, width, height);
	}

	return {
		canvas, draw, backend: '2d' as const,
		fit() { ctx.lineJoin = 'round'; },
		dispose() { canvas.width = canvas.height = 0; }
	};
}
