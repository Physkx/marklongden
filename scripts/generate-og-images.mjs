import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readAppPalette } from './app-css-palette.mjs';

const WIDTH = 1200;
const HEIGHT = 630;
const OUT_DIR = 'static/og';
const ogPng = { compressionLevel: 9, palette: true, quality: 85, effort: 10 };
const photoPng = { ...ogPng, quality: 65 };

const figPage = readAppPalette(await readFile('src/app.css', 'utf8')).dark.figPageHex;

async function cornerColour(path) {
	const { data } = await sharp(path)
		.extract({ left: 0, top: 0, width: 1, height: 1 })
		.flatten({ background: figPage })
		.raw()
		.toBuffer({ resolveWithObject: true });
	return `#${[...data].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

async function cover(src, out) {
	await sharp(src)
		.resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
		.png(photoPng)
		.toFile(out);
}

async function assertFigPageCorner(src) {
	const corner = await cornerColour(src);
	if (corner.toLowerCase() !== figPage.toLowerCase()) {
		throw new Error(`${src} corner ${corner} does not match --fig-page ${figPage}`);
	}
}

async function writeCentred(plate, out) {
	await sharp({
		create: { width: WIDTH, height: HEIGHT, channels: 3, background: figPage }
	})
		.composite([
			{
				input: plate.data,
				left: Math.round((WIDTH - plate.info.width) / 2),
				top: Math.round((HEIGHT - plate.info.height) / 2)
			}
		])
		.removeAlpha()
		.png(ogPng)
		.toFile(out);
}

async function framed(src, out, boxWidth, boxHeight) {
	await assertFigPageCorner(src);
	const plate = await sharp(src)
		.flatten({ background: figPage })
		.resize(boxWidth, boxHeight, { fit: 'inside', kernel: 'lanczos3' })
		.png()
		.toBuffer({ resolveWithObject: true });
	await writeCentred(plate, out);
}

async function trimmedFramed(src, out, maxWidth, maxHeight) {
	await assertFigPageCorner(src);
	const trimmed = await sharp(src)
		.removeAlpha()
		.trim({ background: figPage, threshold: 0 })
		.png()
		.toBuffer({ resolveWithObject: true });
	const { width, height } = trimmed.info;
	const scale = Math.max(1, Math.floor(Math.min(maxWidth / width, maxHeight / height)));
	const plate = await sharp(trimmed.data)
		.resize(width * scale, height * scale, { kernel: 'nearest' })
		.png()
		.toBuffer({ resolveWithObject: true });
	await writeCentred(plate, out);
}

await mkdir(OUT_DIR, { recursive: true });
await cover('static/galaxy-ngc1300.webp', join(OUT_DIR, 'home.png'));
await trimmedFramed(
	'static/plates/fig-cover-dark.png',
	join(OUT_DIR, 'programmers-of-the-universe.png'),
	1100,
	560
);
await framed('static/plates/fig-conway-dark.png', join(OUT_DIR, 'game-of-life.png'), 560, 560);
await framed('static/plates/fig-bench-automaton-wide-dark.png', join(OUT_DIR, 'agent-browsers.png'), 760, 560);
