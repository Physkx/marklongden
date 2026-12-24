import type { RouteId } from '$app/types';

export type PageRoute = Exclude<RouteId, `${string}[${string}`>;

type EssaySectionSource = {
	id: string;
	title: string;
	summary: string;
};

type EssaySection = EssaySectionSource & {
	numeral: string;
};

type EssayFields = {
	href: PageRoute;
	markdownPath: string;
	title: string;
	subtitle: string;
	published: string;
	revised: string;
	blurb: string;
	thumbnail: string;
};

type EssaySource<Sections extends readonly EssaySectionSource[]> = EssayFields & {
	sections: Sections;
};

export type Essay<Id extends string = string> = EssayFields & {
	sections: readonly (EssaySection & { id: Id })[];
};

const romanDigits: readonly [number, string][] = [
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

const roman = (value: number): string => {
	let rest = value;
	let numeral = '';
	for (const [step, digits] of romanDigits) {
		for (; rest >= step; rest -= step) numeral += digits;
	}
	return numeral;
};

const defineEssay = <const Sections extends readonly EssaySectionSource[]>(
	source: EssaySource<Sections>
): Essay<Sections[number]['id']> => ({
	...source,
	sections: source.sections.map((section, index) => ({ ...section, numeral: roman(index + 1) }))
});

export const programmersOfTheUniverse = defineEssay({
	href: '/blog/programmers-of-the-universe',
	markdownPath: '/blog/programmers-of-the-universe.md',
	title: 'The Programmers of the Universe',
	subtitle: 'Recursion, Emergence, and the All-Pervading Mind',
	published: '2026-09-03',
	revised: '2026-12-24',
	blurb: 'An argument that the universe writes its own code, and that intelligence is how it gets written.',
	thumbnail: 'ouroboros',
	sections: [
		{
			id: 's1',
			title: 'The Question of Origins',
			summary:
				'Why the laws of physics permit life, the infinite regress of a creator, and the proposal of a self-writing universe in which creator and creation are one.'
		},
		{
			id: 's2',
			title: 'The Mathematical Universe',
			summary:
				"Max Tegmark's mathematical universe hypothesis, reality as relationships, and the step from mathematical structure to the universe as running computation."
		},
		{
			id: 's3',
			title: 'Emergence: Whole Exceeds Parts',
			summary:
				"Emergence from wetness to mind, scaling from physics to civilisation, and Philip Anderson's More Is Different."
		},
		{
			id: 's4',
			title: 'Life as the Expression of Code',
			summary:
				"Consciousness and free will as emergent computation, Turing's halting problem, Conway's Game of Life, and Stephen Wolfram's computational irreducibility."
		},
		{
			id: 's5',
			title: 'The Fine-Tuning Problem',
			summary:
				"Fine-tuning of the physical constants, the cosmological constant problem, Penrose's low-entropy initial state, the string landscape, and anthropic reasoning."
		},
		{
			id: 's6',
			title: 'The Recursive Creator',
			summary:
				"Intelligence that creates universes: Louis Crane's meduso-anthropic principle, Smolin's cosmological natural selection, Linde's universe creation, Wheeler's participatory universe, and the bootstrap paradox."
		},
		{
			id: 's7',
			title: 'The Ladder Inward',
			summary:
				"Kardashev's energy scale against John Barrow's inward scale of control over ever smaller structures, down to the manipulation of spacetime itself."
		},
		{
			id: 's8',
			title: 'The Silent Sky',
			summary:
				"The Fermi paradox and Robin Hanson's Great Filter: whether the improbable step lies behind us, ahead of us, or nowhere."
		},
		{
			id: 's9',
			title: 'Light as Memory',
			summary:
				"Light as the universe's shared ledger: the night sky as a Riemann sphere, quantum information, and Bell's theorem and entanglement."
		},
		{
			id: 's10',
			title: 'The Aeon Crossing',
			summary:
				"Roger Penrose's conformal cyclic cosmology and its discharge of the low-entropy initial fine-tuning, Hawking points, and intelligence passing an inheritance to a successor aeon."
		},
		{
			id: 's11',
			title: 'The All-Pervading Presence',
			summary:
				'The universal wavefunction as one state, the divine as an emergent pattern present everywhere in the universe, and parallels in the Bhagavad Gita and Gnostic thought.'
		},
		{
			id: 's13',
			title: 'The Logical Entity',
			summary:
				'Physical law as a self-referential logical entity, computational irreducibility, the block universe against the experienced flow of time, and humans as fragments of the cosmic computation.'
		},
		{
			id: 's14',
			title: 'Two Theories of Thought',
			summary:
				"Stephen Wolfram's computational universe and ruliad against Roger Penrose's Goedelian argument and orchestrated objective reduction, with the hard problem of consciousness and panpsychism."
		},
		{
			id: 's15',
			title: 'The Last Invention',
			summary:
				'Artificial superintelligence as the mind that closes the loop, the dark sector, instantiating the constants of the next aeon, and AI alignment.'
		},
		{
			id: 's16',
			title: 'The Contraction',
			summary:
				"Finite experience as deliberate limitation, Isaac Luria's tzimtzum, the lonely Self of the Brihadaranyaka Upanishad, foreknowledge against free will, and Athanasius on God becoming what we are."
		},
		{
			id: 's17',
			title: 'The Circle of Creation',
			summary:
				'The closing synthesis: Wolfram and Penrose left unresolved, mind as natural, and the reader as the narrow vantage through which the universe encounters itself.'
		}
	]
});

export const essays: readonly Essay[] = [programmersOfTheUniverse];

export function formatDate(iso: string): string {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-NZ', {
		year: 'numeric',
		month: 'long',
		timeZone: 'UTC'
	});
}

export function formatFullDate(iso: string): string {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-NZ', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

type CamelCase<Id extends string> = Id extends `${infer Head}-${infer Tail}`
	? `${Head}${Capitalize<CamelCase<Tail>>}`
	: Id;

export const sectionBodyName = <Id extends string>(id: Id): CamelCase<Id> =>
	id.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()) as CamelCase<Id>;

export type EssaySectionBodyName<E extends Essay> = CamelCase<E['sections'][number]['id']>;
