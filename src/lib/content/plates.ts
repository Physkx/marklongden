import { filmTitles } from './film-titles.ts';
import { plateSizes, plateSourceSizes } from './plate-sizes.ts';

type GallerySelection = {
	name: string;
	title: string;
	line: string;
};

type GalleryPlate = GallerySelection & {
	slide: string | undefined;
	w: number;
	h: number;
	sw: number;
	sh: number;
};

const gallerySelection: GallerySelection[] = [
	{
		name: 'tessellation',
		title: 'Birds Into Circuitry',
		line: 'Interlocking birds shear downward until they are the etched traces of a circuit board.'
	},
	{
		name: 'staircase',
		title: 'The Penrose Staircase',
		line: 'A rider turns four corners climbing a staircase and arrives back where he started.'
	},
	{
		name: 'mobius',
		title: 'Ants on a Möbius Strip',
		line: 'A column of ants walks a band with one surface, so the file never ends.'
	},
	{
		name: 'gallery',
		title: 'The Print Gallery',
		line: 'A figure studies a picture of the gallery he is standing in, and the room curls back into itself.'
	},
	{
		name: 'fig-cover',
		title: 'Ouroboros Infinity',
		line: 'The snake eating its own tail, symbolising an eternal self sustaining cycle.'
	},
	{
		name: 'fig-seed',
		title: 'The Seed',
		line: 'Everything carries the blueprint for its own future.'
	},
	{
		name: 'fig-frames',
		title: 'Nested Self-Similar Frames',
		line: 'Where a rule can describe itself, structure folds inward without end.'
	},
	{
		name: 'fig-life',
		title: 'Life From Rules',
		line: 'A cellular lattice grows into leaf, eye and mind without leaving the geometry that began it.'
	},
	{
		name: 'fig-tuning',
		title: 'The Constants as Settings',
		line: 'Five dials on one panel, and behind them the half-drawn worlds every other setting produces.'
	},
	{
		name: 'fig-multiverse',
		title: 'A Universe Among Universes',
		line: 'When every possibility is allowed to exist, our own existence should not be a surprise.'
	},
	{
		name: 'fig-one-universe',
		title: 'The Singular Universe',
		line: 'One universe held in a precisely fitted frame.'
	},
	{
		name: 'fig-hands',
		title: 'M.C. Escher’s Drawing Hands',
		line: 'Each hand draws the hand that draws it, closing creator and creation into one act.'
	},
	{
		name: 'fig-demiurge',
		title: 'The Demiurge',
		line: 'A lion in the head of a serpent, coiled through a figure that cannot exist, with a world in his keeping.'
	},
	{
		name: 'fig-observer',
		title: 'The Observer',
		line: 'An astronomer looks across the universe and finds himself at the far end of the view.'
	},
	{
		name: 'fig-ladder',
		title: 'The Descent Inward',
		line: 'Life reaching back down through the code, toward the fabric that wrote it.'
	},
	{
		name: 'fig-chain',
		title: 'The Chain of Scale',
		line: 'Galaxy, star, world, mind, molecule and atom on one unbroken line.'
	},
	{
		name: 'fig-filter',
		title: 'The Great Filter',
		line: 'A barrier drawn from silence. What looks like failure may just be intelligence descending the Barrow scale.'
	},
	{
		name: 'fig-depth',
		title: 'Depth of Memory',
		line: 'To look outward is to look back: every stop along the beam is older than the last.'
	},
	{
		name: 'fig-aeons',
		title: 'Two Aeons',
		line: 'Two aeons meet at a conformal crossing, the end of each becoming the beginning of the next.'
	},
	{
		name: 'fig-presence',
		title: 'The All-Pervading Presence',
		line: 'Stone, star, figure and mind, drawn by a single line that never lifts between them.'
	},
	{
		name: 'fig-breath',
		title: 'One Breath',
		line: 'Rivers into roots, roots into tree, tree into arm, hand into galaxy.'
	},
	{
		name: 'fig-block',
		title: 'The Block Universe',
		line: 'No moment, once part of the structure, is ever taken out of it.'
	},
	{
		name: 'fig-thought',
		title: 'Two Pictures of Thought',
		line: "Wolfram's rewriting universe on the left, Penrose's bounded formal system on the right."
	},
	{
		name: 'fig-writer',
		title: 'The Writer',
		line: 'Nothing inside will tell you whether anyone is home.'
	},
	{
		name: 'fig-orrery',
		title: 'The Orrery',
		line: 'Where the sun should be, a craftsman assembles the orrery he sits inside.'
	},
	{
		name: 'fig-tzimtzum',
		title: 'Tzimtzum',
		line: "The infinite withdraws from one region of itself so that a world has somewhere to be."
	}
];

export const plates: GalleryPlate[] = gallerySelection.map((entry) => {
	if (Object.hasOwn(filmTitles, entry.name)) {
		throw new Error(`gallery plate "${entry.name}" is an essay film`);
	}

	const size = plateSizes[entry.name];
	const proof = `${entry.name}-proof`;
	const slide = plateSourceSizes[proof] ? proof : undefined;
	const source = plateSourceSizes[slide ?? entry.name];
	if (!size || !source) throw new Error(`plate "${entry.name}" has no bake. Run \`pnpm plates\`.`);

	return { ...entry, slide, w: size[0], h: size[1], sw: source[0], sh: source[1] };
});

export const plateIndex = new Map(plates.map((plate, i) => [plate.name, i]));

const ROMAN: [number, string][] = [
	[1000, 'M'],
	[900, 'CM'],
	[500, 'D'],
	[400, 'CD'],
	[100, 'C'],
	[90, 'XC'],
	[50, 'L'],
	[40, 'XL'],
	[10, 'X'],
	[9, 'IX'],
	[5, 'V'],
	[4, 'IV'],
	[1, 'I']
];

function toRoman(n: number): string {
	let rest = n;
	let out = '';
	for (const [value, numeral] of ROMAN) {
		for (; rest >= value; rest -= value) out += numeral;
	}
	return out;
}

export const plateTotal = toRoman(plates.length);

export function plateNumeral(index: number): string {
	return toRoman(index + 1);
}
