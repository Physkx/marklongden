export const CELL = 3;
export const LEVELS = 5;
export const INK_GAMMA = 1.35;
export const PAPER_FLOOR = 0.09;

export const BAYER8: readonly (readonly number[])[] = [
	[0, 32, 8, 40, 2, 34, 10, 42],
	[48, 16, 56, 24, 50, 18, 58, 26],
	[12, 44, 4, 36, 14, 46, 6, 38],
	[60, 28, 52, 20, 62, 30, 54, 22],
	[3, 35, 11, 43, 1, 33, 9, 41],
	[51, 19, 59, 27, 49, 17, 57, 25],
	[15, 47, 7, 39, 13, 45, 5, 37],
	[63, 31, 55, 23, 61, 29, 53, 21]
].map((row) => row.map((v) => v / 64));

export const BAYER_OFFSET: readonly (readonly number[])[] = BAYER8.map((row) =>
	row.map((v) => (v - 0.5) / (LEVELS - 1))
);

export function bakeInk(tone: number): number {
	if (tone <= 0) return 0;
	const v = tone ** INK_GAMMA;
	return v <= PAPER_FLOOR ? 0 : (v - PAPER_FLOOR) / (1 - PAPER_FLOOR);
}

export function quantiseStop(ink: number, x: number, y: number): number {
	const v = ink + BAYER_OFFSET[y & 7][x & 7];
	if (v <= 0) return 0;
	if (v >= 1) return LEVELS - 1;
	return Math.round(v * (LEVELS - 1));
}

export function weaveMask(columns: number, peak: number): string {
	const cells = BAYER8.flatMap((row, y) =>
		Array.from({ length: columns }, (_, x) => x)
			.filter((x) => row[x & 7] < (x / (columns - 1)) ** 1.6 * peak)
			.map((x) => `M${x} ${y}h1v1h-1z`)
	);
	const size = `width="${columns * CELL}" height="${8 * CELL}" viewBox="0 0 ${columns} 8"`;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${size} shape-rendering="crispEdges"><path d="${cells.join('')}"/></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
