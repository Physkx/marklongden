type Edge = [number, number];

type Graph = {
	nodeCount: number;
	edges: Edge[];
};

export const SEED = 6655;

const DT = 1 / 30;
const SPRING_K = 0.15;
const SPRING_REST = 0.045;
const REPEL_K = 0.004;
const REPEL_MAX = SPRING_REST * 4;
const MAX_STEP = 0.01;
const VEL_DAMP = 0.8;
const FORCE_GAIN = 0.12;
const NODE_OFFSET = 0.012;

const EPS = 1e-8;

export function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function initialGraph(): Graph {
	return { nodeCount: 1, edges: [[0, 0], [0, 0]] };
}

type RewriteEvent = { x: number; y: number; z: number; w: number };

type Coords = Float32Array | Float64Array;

export function rewrite(state: Graph, budget = Infinity): { graph: Graph; born: RewriteEvent[] } {
	const { edges, nodeCount } = state;
	const bySource = new Map<number, number[]>();
	for (let i = 0; i < edges.length; i++) {
		const x = edges[i][0];
		const bucket = bySource.get(x);
		if (bucket) bucket.push(i);
		else bySource.set(x, [i]);
	}

	const used = new Uint8Array(edges.length);
	const born: RewriteEvent[] = [];
	let next = nodeCount;
	for (const [x, bucket] of bySource) {
		for (let k = 0; k + 1 < bucket.length && born.length < budget; k += 2) {
			const i = bucket[k];
			const j = bucket[k + 1];
			used[i] = 1;
			used[j] = 1;
			born.push({ x, y: edges[i][1], z: edges[j][1], w: next++ });
		}
		if (born.length >= budget) break;
	}

	const nextEdges: Edge[] = [];
	for (let i = 0; i < edges.length; i++) {
		if (!used[i]) nextEdges.push(edges[i]);
	}
	for (const ev of born) {
		nextEdges.push([ev.x, ev.y], [ev.x, ev.w], [ev.y, ev.w], [ev.z, ev.w]);
	}
	return { graph: { nodeCount: next, edges: nextEdges }, born };
}

export function layoutStep(graph: Graph, positions: Coords, velocities: Coords): void {
	const n = graph.nodeCount;
	const fx = new Float64Array(n);
	const fy = new Float64Array(n);

	for (const [a, b] of graph.edges) {
		if (a === b) continue;
		const dx = positions[b * 2] - positions[a * 2];
		const dy = positions[b * 2 + 1] - positions[a * 2 + 1];
		const dist = Math.hypot(dx, dy) || EPS;
		const pull = SPRING_K * (dist - SPRING_REST);
		const ux = dx / dist;
		const uy = dy / dist;
		fx[a] += pull * ux;
		fy[a] += pull * uy;
		fx[b] -= pull * ux;
		fy[b] -= pull * uy;
	}

	let minX = Infinity;
	let minY = Infinity;
	for (let i = 0; i < n; i++) {
		if (positions[i * 2] < minX) minX = positions[i * 2];
		if (positions[i * 2 + 1] < minY) minY = positions[i * 2 + 1];
	}
	const cell = REPEL_MAX;
	const cols = new Map<number, number[]>();
	for (let i = 0; i < n; i++) {
		const cx = Math.floor((positions[i * 2] - minX) / cell);
		const cy = Math.floor((positions[i * 2 + 1] - minY) / cell);
		const key = cx * 73856093 + cy;
		const bucket = cols.get(key);
		if (bucket) bucket.push(i);
		else cols.set(key, [i]);
	}

	for (let i = 0; i < n; i++) {
		const ix = positions[i * 2];
		const iy = positions[i * 2 + 1];
		const cx = Math.floor((ix - minX) / cell);
		const cy = Math.floor((iy - minY) / cell);
		for (let ox = -1; ox <= 1; ox++) {
			for (let oy = -1; oy <= 1; oy++) {
				const bucket = cols.get((cx + ox) * 73856093 + (cy + oy));
				if (!bucket) continue;
				for (const j of bucket) {
					if (j <= i) continue;
					const dx = positions[j * 2] - ix;
					const dy = positions[j * 2 + 1] - iy;
					const dist2 = dx * dx + dy * dy + EPS;
					if (dist2 > REPEL_MAX * REPEL_MAX) continue;
					const dist = Math.sqrt(dist2);
					const push = REPEL_K / dist2;
					const ux = dx / dist;
					const uy = dy / dist;
					fx[i] -= push * ux;
					fy[i] -= push * uy;
					fx[j] += push * ux;
					fy[j] += push * uy;
				}
			}
		}
	}

	for (let i = 0; i < n; i++) {
		let dx = velocities[i * 2] * VEL_DAMP + DT * FORCE_GAIN * fx[i];
		let dy = velocities[i * 2 + 1] * VEL_DAMP + DT * FORCE_GAIN * fy[i];
		const mag = Math.hypot(dx, dy);
		if (mag > MAX_STEP) {
			dx *= MAX_STEP / mag;
			dy *= MAX_STEP / mag;
		}
		velocities[i * 2] = dx;
		velocities[i * 2 + 1] = dy;
		positions[i * 2] += dx;
		positions[i * 2 + 1] += dy;
	}
}

export function seatNewNodes(
	graph: Graph,
	oldCount: number,
	positions: Coords,
	velocities: Coords,
	rng: () => number
): { positions: Float64Array; velocities: Float64Array } {
	const size = graph.nodeCount * 2;
	const nextP = new Float64Array(size);
	nextP.set(positions.subarray(0, Math.min(positions.length, size)));
	const nextV = new Float64Array(size);
	nextV.set(velocities.subarray(0, Math.min(velocities.length, size)));

	const parentOf = new Int32Array(graph.nodeCount).fill(-1);
	for (const [a, b] of graph.edges) {
		if (a >= oldCount && b < oldCount && parentOf[a] < 0) parentOf[a] = b;
		if (b >= oldCount && a < oldCount && parentOf[b] < 0) parentOf[b] = a;
	}
	for (let i = oldCount; i < graph.nodeCount; i++) {
		const p = parentOf[i] < 0 ? 0 : parentOf[i];
		nextP[i * 2] = nextP[p * 2] + (rng() * 2 - 1) * NODE_OFFSET;
		nextP[i * 2 + 1] = nextP[p * 2 + 1] + (rng() * 2 - 1) * NODE_OFFSET;
	}
	return { positions: nextP, velocities: nextV };
}
