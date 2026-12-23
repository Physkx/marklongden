type BaseFilmMeta = {
	inkMin: number;
	inkMax: number;
	mode: 'hold' | 'loop' | 'once';
	scored?: true;
};

export type PlateFilmMeta = BaseFilmMeta & { colour?: never };

export type ColourFilmMeta = BaseFilmMeta & { colour: true; w: number; h: number };

export type FilmMeta = PlateFilmMeta | ColourFilmMeta;

export const films: Record<string, FilmMeta> = {
	'fig-conway': { inkMin: 0.1216, inkMax: 0.7765, mode: 'hold' },
	'fig-cycle': { inkMin: 0.1608, inkMax: 0.7922, mode: 'loop' },
	'fig-hopf': { inkMin: 0.0235, inkMax: 0.9922, mode: 'loop', colour: true, w: 1440, h: 1440 },
	'fig-hypergraph': { inkMin: 0.0667, inkMax: 0.9843, mode: 'once', scored: true, colour: true, w: 960, h: 960 },
	'fig-metamorphosis': { inkMin: 0.1529, inkMax: 0.7843, mode: 'once' },
	'fig-painter': { inkMin: 0.1098, inkMax: 0.8784, mode: 'loop' },
	'fig-regression': { inkMin: 0.0392, inkMax: 0.8078, mode: 'loop' },
	'fig-scales': { inkMin: 0.1765, inkMax: 0.8667, mode: 'loop' },
	'fig-tribar': { inkMin: 0.1373, inkMax: 0.9765, mode: 'loop' },
	'fig-wave': { inkMin: 0.0863, inkMax: 0.8745, mode: 'loop', colour: true, w: 1344, h: 768 }
};
