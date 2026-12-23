const CHANNEL_SHIFT = 18;
const HAIRLINE_HEIGHT = 1.5;
const HAIRLINE_ALPHA = 0.25;
const BLOCK_ALPHA = 0.85;
const SCANLINE_ALPHA = 0.06;
const WHITE = '#ffffff';

export const GRAIN_ALPHA = 140;

export type PortraitPalette = {
	hairline: string;
	blocks: [string, string, string];
};

export type Offset = { x: number; y: number };
export type Area = Offset & { w: number; h: number };
export type Copy = Area & { kind: 'copy'; to: Offset; alpha: number };
export type Fill = Area & { kind: 'fill'; colour: string; alpha: number };

export type PortraitFrame = {
	red: Offset;
	blue: Offset;
	smears: Copy[];
	glitches: (Copy | Fill)[];
	grain: { y: number; rows: number; values: Uint8ClampedArray<ArrayBuffer> } | null;
	inversions: Area[];
};

export type PortraitRenderer = {
	load: (source: HTMLCanvasElement) => void;
	draw: (frame: PortraitFrame) => void;
};

type FrameState = {
	envelope: number;
	bursting: boolean;
	flashing: boolean;
	palette: PortraitPalette;
	width: number;
	height: number;
};

export function planFrame(state: FrameState): PortraitFrame {
	const { envelope: k, bursting, flashing, palette, width: W, height: H } = state;
	const random = Math.random;
	const centred = () => random() - 0.5;

	const split = k * CHANNEL_SHIFT * (random() < 0.3 ? 2 : 1);
	const red = { x: -split * (0.5 + random() * 0.5), y: centred() * split * 0.3 };
	const blue = { x: split * (0.5 + random() * 0.5), y: centred() * split * 0.3 };

	const smears: Copy[] = [];
	const smearCount = random() < k * 0.9 ? Math.floor(1 + k * 6) : 0;
	for (let i = 0; i < smearCount; i++) {
		const y = random() * H;
		const h = 20 + random() * 160 * k;
		const alpha = 0.55 + random() * 0.4;
		const to = { x: centred() * 30 * k, y: y + centred() * 40 * k };
		smears.push({ kind: 'copy', x: 0, y, w: W, h, to, alpha });
	}

	const glitches: (Copy | Fill)[] = [];
	const sliceCount = Math.floor(k * 14 * random());
	for (let i = 0; i < sliceCount; i++) {
		const y = random() * H;
		const h = 2 + random() * 60 * k;
		const x = centred() * 220 * k;
		glitches.push({ kind: 'copy', x: 0, y, w: W, h, to: { x, y }, alpha: 1 });
		if (random() < 0.25) {
			glitches.push({ kind: 'fill', x: 0, y, w: W, h: HAIRLINE_HEIGHT, colour: palette.hairline, alpha: HAIRLINE_ALPHA });
		}
	}

	const blockCount = random() < k ? Math.floor(k * 10 * random()) : 0;
	for (let i = 0; i < blockCount; i++) {
		const w = Math.min(W, 16 + Math.floor(random() * 4) * 32);
		const h = Math.min(H, 16 + Math.floor(random() * 3) * 16);
		const x = Math.floor((random() * Math.max(1, W - w)) / 16) * 16;
		const y = Math.floor((random() * Math.max(1, H - h)) / 16) * 16;
		if (random() < 0.7) {
			const to = { x: x + centred() * 120 * k, y: y + centred() * 60 * k };
			glitches.push({ kind: 'copy', x, y, w, h, to, alpha: 1 });
		} else {
			const colour = palette.blocks[Math.floor(random() * 3)];
			glitches.push({ kind: 'fill', x, y, w, h, colour, alpha: BLOCK_ALPHA });
		}
	}

	const scanlineCount = Math.floor(k * 60);
	for (let i = 0; i < scanlineCount; i++) {
		const x = random() * W * 0.5;
		const y = random() * H;
		const w = random() * W * 0.6;
		glitches.push({ kind: 'fill', x, y, w, h: 1, colour: WHITE, alpha: SCANLINE_ALPHA });
	}

	let grain: PortraitFrame['grain'] = null;
	if (bursting && random() < k * 0.5) {
		const y = random() * H;
		const rows = Math.max(1, Math.ceil(Math.min(4 + random() * 30, Math.max(1, H - y))));
		const values = new Uint8ClampedArray(W * rows);
		for (let i = 0; i < values.length; i++) values[i] = random() * 255;
		grain = { y: Math.floor(y), rows, values };
	}

	const inversions: Area[] = [];
	if (bursting && random() < k * 0.12) {
		const y = random() * H;
		inversions.push({ x: 0, y, w: W, h: 20 + random() * 200 });
	}
	if (flashing) inversions.push({ x: 0, y: 0, w: W, h: H });

	return { red, blue, smears, glitches, grain, inversions };
}
