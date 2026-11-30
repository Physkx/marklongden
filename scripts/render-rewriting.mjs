import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

import { SEED, initialGraph, layoutStep, mulberry32, rewrite, seatNewNodes } from './hypergraph.ts';
import { INK, PAPER_SEED, agedSheet } from './parchment.mjs';

const OUT_DIR = process.env.REWRITE_OUT ?? 'art/raw/h3/rewriting-20261013';

const SIZE = 1216;
const SS = 2;
const FPS = 24;
const FRAMES = 209;
const PLATE_FRAME = 12;

const FOCAL_EDGE_PX = 250;
const DIST = 3.2;
const TILT_DEG = 24;
const NEAR = 0.45;
const DEPTH_RUMPLE = 0.6;
const DEPTH_JITTER = 0.6;
const EYE = { x: -0.12, y: -0.2, yawDeg: -2 };

const EDGE_PX = 4.5;
const EDGE_PX_MIN = 3.8;
const EDGE_PX_MAX = 7.3;
const NODE_R = 5.9;
const NODE_R_MIN = 3.9;
const NODE_R_MAX = 10.2;
const EDGE_ALPHA = 0.66;
const PALLOR = 0.27;
const EDGE_FADE = [1.75, 0.38];
const NODE_FADE = [1.85, 0.5];
const FEATHER_PX = 0.8;
const CLOSE_IN = 0.25;

const WARM_GENERATIONS = 12;
const WARM_STEPS = 40;
const WARM_SETTLE = 5000;

const EVENTS_PER_FRAME = 3;
const STEPS_PER_FRAME = 3;
const ARRIVE_S = 0.8;
const LEAVE_S = 0.5;

function stroke(cover, size, x0, y0, x1, y1, w, feather, alpha) {
	const pad = w + feather + 1;
	const lo = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
	const hi = Math.min(size - 1, Math.ceil(Math.max(y0, y1) + pad));
	const left = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
	const right = Math.min(size - 1, Math.ceil(Math.max(x0, x1) + pad));
	if (lo > hi || left > right) return;

	const dx = x1 - x0;
	const dy = y1 - y0;
	const len2 = dx * dx + dy * dy;
	const len = Math.sqrt(len2);
	const reach = Math.abs(dy) > 1e-6 ? (pad * len) / Math.abs(dy) : Infinity;
	for (let y = lo; y <= hi; y++) {
		let from = left;
		let to = right;
		if (reach < right - left) {
			const xl = x0 + ((y - y0) * dx) / dy;
			from = Math.max(left, Math.floor(xl - reach));
			to = Math.min(right, Math.ceil(xl + reach));
		}
		const row = y * size;
		for (let x = from; x <= to; x++) {
			let t = len2 === 0 ? 0 : ((x - x0) * dx + (y - y0) * dy) / len2;
			t = t < 0 ? 0 : t > 1 ? 1 : t;
			const px = x0 + dx * t;
			const py = y0 + dy * t;
			const d = Math.hypot(x - px, y - py);
			if (d > w + feather) continue;
			const a = d <= w ? 1 : 1 - (d - w) / feather;
			const v = cover[row + x] + a * alpha;
			cover[row + x] = v > 1 ? 1 : v;
		}
	}
}

function rumple(x, y) {
	return (
		Math.sin(1.3 * x + 1.3) * Math.cos(1.1 * y + 0.4) + 0.5 * Math.sin(2.1 * x - 2.4 * y + 2.1)
	);
}

function scatter(i) {
	const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return (v - Math.floor(v)) * 2 - 1;
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

async function main() {
	const geometryDir = `${OUT_DIR}/geometry`;
	await mkdir(geometryDir, { recursive: true });

	const rng = mulberry32(SEED);
	let graph = initialGraph();
	let positions = new Float64Array(2);
	let velocities = new Float64Array(2);

	for (let g = 0; g < WARM_GENERATIONS; g++) {
		const old = graph.nodeCount;
		graph = rewrite(graph).graph;
		({ positions, velocities } = seatNewNodes(graph, old, positions, velocities, rng));
		for (let s = 0; s < WARM_STEPS; s++) layoutStep(graph, positions, velocities);
	}
	for (let s = 0; s < WARM_SETTLE; s++) layoutStep(graph, positions, velocities);
	const warmCount = graph.nodeCount;
	console.log(`warm: ${warmCount} nodes, ${graph.edges.length} edges`);

	let nodeAge = new Float32Array(graph.nodeCount).fill(-1e6);
	let edgeAge = new Map();
	for (const [a, b] of graph.edges) edgeAge.set(`${a},${b}`, -1e6);
	let leaving = [];

	const sheet = agedSheet(SIZE);
	const raster = SIZE * SS;

	const warmLens = [];
	for (const [a, b] of graph.edges) {
		if (a === b) continue;
		warmLens.push(
			Math.hypot(positions[b * 2] - positions[a * 2], positions[b * 2 + 1] - positions[a * 2 + 1])
		);
	}
	warmLens.sort((x, y) => x - y);
	const medianEdge = warmLens[Math.floor(warmLens.length / 2)];
	console.log(`camera: median edge ${medianEdge.toFixed(5)} raw`);

	const growth = (warmCount + EVENTS_PER_FRAME * FRAMES) / warmCount;
	let cx0 = 0;
	let cy0 = 0;
	for (let i = 0; i < graph.nodeCount; i++) {
		cx0 += positions[i * 2];
		cy0 += positions[i * 2 + 1];
	}
	cx0 /= graph.nodeCount;
	cy0 /= graph.nodeCount;

	let depth = new Float64Array(graph.nodeCount);
	for (let i = 0; i < graph.nodeCount; i++) {
		const x = (positions[i * 2] - cx0) / medianEdge;
		const y = (positions[i * 2 + 1] - cy0) / medianEdge;
		depth[i] = DEPTH_RUMPLE * rumple(x, y) + DEPTH_JITTER * scatter(i);
	}

	const cover = new Float32Array(raster * raster);
	const out = Buffer.alloc(SIZE * SIZE * 3);
	const feather = FEATHER_PX * SS;
	const arriveFrames = ARRIVE_S * FPS;
	const leaveFrames = LEAVE_S * FPS;
	const focal = FOCAL_EDGE_PX * DIST * SS;
	const tilt = (TILT_DEG * Math.PI) / 180;
	const cosT = Math.cos(tilt);
	const sinT = Math.sin(tilt);
	let coverage = 0;

	const started = Date.now();
	for (let f = 0; f < FRAMES; f++) {
		for (let s = 0; s < STEPS_PER_FRAME; s++) layoutStep(graph, positions, velocities);
		const old = graph.nodeCount;
		const { graph: next, born } = rewrite(graph, EVENTS_PER_FRAME);
		graph = next;
		({ positions, velocities } = seatNewNodes(graph, old, positions, velocities, rng));

		const nextAge = new Float32Array(graph.nodeCount);
		nextAge.set(nodeAge.subarray(0, Math.min(nodeAge.length, nextAge.length)));
		const nextDepth = new Float64Array(graph.nodeCount);
		nextDepth.set(depth);
		for (const ev of born) {
			nextAge[ev.w] = f;
			nextDepth[ev.w] =
				(depth[ev.x] + depth[ev.y] + depth[ev.z]) / 3 + 0.6 * DEPTH_JITTER * scatter(ev.w);
			const was = edgeAge.get(`${ev.x},${ev.z}`) ?? f;
			leaving.push({
				a: ev.x,
				b: ev.z,
				left: f,
				ink: Math.min(1, (f - was + 1) / arriveFrames)
			});
		}
		nodeAge = nextAge;
		depth = nextDepth;
		const nextEdgeAge = new Map();
		for (const [a, b] of graph.edges) {
			const key = `${a},${b}`;
			if (!nextEdgeAge.has(key)) nextEdgeAge.set(key, edgeAge.get(key) ?? f);
		}
		edgeAge = nextEdgeAge;
		leaving = leaving.filter((e) => f - e.left < leaveFrames);

		const t = FRAMES < 2 ? 0 : f / (FRAMES - 1);
		const norm = Math.pow(growth, CLOSE_IN * t) / medianEdge;

		{
			const count = graph.nodeCount;
			const nodes = new Float32Array(count * 4);
			for (let i = 0; i < count; i++) {
				nodes[i * 4] = (positions[i * 2] - cx0) * norm;
				nodes[i * 4 + 1] = (positions[i * 2 + 1] - cy0) * norm;
				nodes[i * 4 + 2] = depth[i];
				nodes[i * 4 + 3] = Math.min(1e5, f - nodeAge[i]);
			}
			const rels = new Float32Array((graph.edges.length + leaving.length) * 4);
			let k = 0;
			for (const [a, b] of graph.edges) {
				const bornAt = edgeAge.get(`${a},${b}`) ?? f;
				rels.set([a, b, Math.min(1, (f - bornAt + 1) / arriveFrames), Math.min(1e5, f - bornAt)], k);
				k += 4;
			}
			for (const e of leaving) {
				rels.set([e.a, e.b, e.ink * (1 - (f - e.left + 1) / leaveFrames), -1], k);
				k += 4;
			}
			const tag = String(f).padStart(4, '0');
			await writeFile(`${geometryDir}/nodes_${tag}.f32`, Buffer.from(nodes.buffer));
			await writeFile(`${geometryDir}/rels_${tag}.f32`, Buffer.from(rels.buffer));
		}
		if (f % 40 === 0 || f === FRAMES - 1) {
			const secs = ((Date.now() - started) / 1000).toFixed(0);
			console.log(`frame ${f + 1}/${FRAMES}  nodes ${graph.nodeCount}  ${secs}s`);
		}

		if (f !== PLATE_FRAME) continue;
		const camX = EYE.x;
		const camY = EYE.y;
		const yaw = (EYE.yawDeg * Math.PI) / 180;
		const cosY = Math.cos(yaw);
		const sinY = Math.sin(yaw);

		const n = graph.nodeCount;
		const X = new Float64Array(n);
		const Y = new Float64Array(n);
		const D = new Float64Array(n);
		for (let i = 0; i < n; i++) {
			const x = (positions[i * 2] - cx0) * norm - camX;
			const y = (positions[i * 2 + 1] - cy0) * norm - camY;
			const z = depth[i];
			const xr = x * cosY + z * sinY;
			const zr = -x * sinY + z * cosY;
			X[i] = xr;
			Y[i] = y * cosT - zr * sinT;
			D[i] = y * sinT + zr * cosT + DIST;
		}
		const sx = (x, d) => (focal * x) / d + raster / 2;
		const sy = (y, d) => (-focal * y) / d + raster / 2;

		const rule = (a, b, ink) => {
			if (a === b || ink <= 0) return;
			let xa = X[a];
			let ya = Y[a];
			let da = D[a];
			let xb = X[b];
			let yb = Y[b];
			let db = D[b];
			if (da < NEAR && db < NEAR) return;
			if (da < NEAR) {
				const k = (NEAR - da) / (db - da);
				xa += (xb - xa) * k;
				ya += (yb - ya) * k;
				da = NEAR;
			} else if (db < NEAR) {
				const k = (NEAR - db) / (da - db);
				xb += (xa - xb) * k;
				yb += (ya - yb) * k;
				db = NEAR;
			}
			const mid = (da + db) / 2;
			const fade = clamp(EDGE_FADE[0] - PALLOR * mid, EDGE_FADE[1], 1);
			const w = (clamp((EDGE_PX * DIST) / mid, EDGE_PX_MIN, EDGE_PX_MAX) / 2) * SS;
			stroke(cover, raster, sx(xa, da), sy(ya, da), sx(xb, db), sy(yb, db), w, feather, ink * EDGE_ALPHA * fade);
		};

		cover.fill(0);
		for (const [a, b] of graph.edges) {
			const bornAt = edgeAge.get(`${a},${b}`) ?? f;
			rule(a, b, Math.min(1, (f - bornAt + 1) / arriveFrames));
		}
		for (const e of leaving) {
			rule(e.a, e.b, e.ink * (1 - (f - e.left + 1) / leaveFrames));
		}
		for (let i = 0; i < n; i++) {
			if (D[i] < NEAR) continue;
			const ink = Math.min(1, (f - nodeAge[i] + 1) / arriveFrames);
			if (ink <= 0) continue;
			const r = clamp((NODE_R * DIST) / D[i], NODE_R_MIN, NODE_R_MAX) * SS;
			const x = sx(X[i], D[i]);
			const y = sy(Y[i], D[i]);
			if (x < -r || y < -r || x > raster + r || y > raster + r) continue;
			const fade = clamp(NODE_FADE[0] - PALLOR * D[i], NODE_FADE[1], 1);
			stroke(cover, raster, x, y, x, y, r, feather, ink * fade);
		}

		let inked = 0;
		for (let y = 0; y < SIZE; y++) {
			for (let x = 0; x < SIZE; x++) {
				let acc = 0;
				for (let oy = 0; oy < SS; oy++) {
					const row = (y * SS + oy) * raster + x * SS;
					for (let ox = 0; ox < SS; ox++) acc += cover[row + ox];
				}
				const a = acc / (SS * SS);
				inked += a;
				const i = y * SIZE + x;
				for (let c = 0; c < 3; c++) {
					const paper = sheet[i * 3 + c];
					const v = paper + (INK[c] - paper) * a;
					out[i * 3 + c] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
				}
			}
		}
		coverage = Number((inked / (SIZE * SIZE)).toFixed(3));

		const plate = `${OUT_DIR}/plate-${SIZE}.png`;
		await sharp(out, { raw: { width: SIZE, height: SIZE, channels: 3 } })
			.png({ compressionLevel: 6 })
			.toFile(plate);
		console.log(`${plate}  coverage ${coverage}`);
	}

	await writeFile(
		`${geometryDir}/meta.json`,
		JSON.stringify({
			frames: FRAMES, fps: FPS, warmCount, nodesAtEnd: graph.nodeCount,
			eventsPerFrame: EVENTS_PER_FRAME, arriveFrames, leaveFrames
		}) + '\n'
	);
	console.log(`${geometryDir}  ${FRAMES} frames`);
	await writeFile(
		`${OUT_DIR}/reference.json`,
		JSON.stringify(
			{
				frames: FRAMES, fps: FPS, eventsPerFrame: EVENTS_PER_FRAME, closeIn: CLOSE_IN,
				depthRumple: DEPTH_RUMPLE, depthJitter: DEPTH_JITTER, warmGenerations: WARM_GENERATIONS,
				seed: SEED, nodesAtEnd: graph.nodeCount,
				plate: {
					size: SIZE, frame: PLATE_FRAME, focalEdgePx: FOCAL_EDGE_PX, dist: DIST, tiltDeg: TILT_DEG,
					eye: EYE, edgePx: [EDGE_PX_MIN, EDGE_PX, EDGE_PX_MAX], nodeR: [NODE_R_MIN, NODE_R, NODE_R_MAX],
					paperSeed: PAPER_SEED, coverage
				}
			},
			null,
			2
		) + '\n'
	);
}

await main();
