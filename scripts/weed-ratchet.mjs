import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'svelte/compiler';
import * as ts from 'typescript/ast';
import { API } from 'typescript/sync';
import { listFiles } from './lint-comments.mjs';

const ROOT = join(import.meta.dirname, '..');
const BASELINE = join(import.meta.dirname, 'weed-baseline.json');
const MAX_LINES = 1500;
const ADVICE = {
	any: 'Use the actual type or narrow unknown.',
	'unknown-cast': 'Validate the value at its boundary or type it at the source.',
	oversize: `Remove dead code or extract a coherent module to stay within ${MAX_LINES} lines.`
};

using api = new API();

function countScriptTypes(file, text, add) {
	using retained = api.createSourceFile(file, text);
	const source = retained.sourceFile;
	const isAssertion = (node) => ts.isAsExpression(node) || ts.isTypeAssertion(node);
	function visit(node) {
		if (node.kind === ts.SyntaxKind.AnyKeyword) add('any');
		if (isAssertion(node)) {
			let inner = node.expression;
			while (ts.isParenthesizedExpression(inner)) inner = inner.expression;
			if (isAssertion(inner)) {
				let type = inner.type;
				while (ts.isParenthesizedTypeNode(type)) type = type.type;
				if (type.kind === ts.SyntaxKind.UnknownKeyword) add('unknown-cast');
			}
		}
		node.forEachChild(visit);
	}
	visit(source);
}

function countSvelteTypes(text, add) {
	const isAssertion = (node) => node?.type === 'TSAsExpression' || node?.type === 'TSTypeAssertion';
	function visit(node) {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'TSAnyKeyword') add('any');
		if (isAssertion(node) && isAssertion(node.expression)) {
			let type = node.expression.typeAnnotation;
			while (type?.type === 'TSParenthesizedType') type = type.typeAnnotation;
			if (type?.type === 'TSUnknownKeyword') add('unknown-cast');
		}
		Object.values(node).forEach(visit);
	}
	visit(parse(text, { modern: true }));
}

function scan() {
	const current = {};
	for (const file of listFiles().filter((path) => /\.(js|mjs|ts|svelte)$/.test(path))) {
		const text = readFileSync(join(ROOT, file), 'utf8');
		const counts = {};
		const add = (metric) => {
			counts[metric] = (counts[metric] ?? 0) + 1;
		};
		const svelte = file.endsWith('.svelte');
		if (svelte) countSvelteTypes(text, add);
		else countScriptTypes(file, text, add);
		if (!file.startsWith('tests/') && !(svelte && file.startsWith('src/routes/blog/'))) {
			const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
			if (lines > MAX_LINES) counts.oversize = lines - MAX_LINES;
		}
		if (Object.keys(counts).length) current[file] = counts;
	}
	return current;
}

function readBaseline() {
	const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'));
	const isRecord = (value) => value && typeof value === 'object' && !Array.isArray(value);
	if (!isRecord(baseline)) throw new Error('Invalid weed baseline.');
	for (const [file, counts] of Object.entries(baseline)) {
		const entries = isRecord(counts) ? Object.entries(counts) : [];
		if (!entries.length || entries.some(([metric, count]) =>
			!Object.hasOwn(ADVICE, metric) || !Number.isSafeInteger(count) || count < 1
		)) {
			throw new Error(`Invalid weed baseline counts for ${file}.`);
		}
	}
	return baseline;
}

function main(args) {
	const update = args.length === 1 && args[0] === '--update';
	if (args.length && !update) throw new Error('Usage: node scripts/weed-ratchet.mjs [--update]');
	const baseline = readBaseline();
	const current = scan();
	let rises = 0;
	let drops = 0;
	for (const file of new Set([...Object.keys(current), ...Object.keys(baseline)])) {
		for (const [metric, advice] of Object.entries(ADVICE)) {
			const before = baseline[file]?.[metric] ?? 0;
			const after = current[file]?.[metric] ?? 0;
			if (after > before) {
				console.error(`${file}: ${metric} rose ${before} -> ${after}. ${advice}`);
				rises++;
			} else if (after < before) {
				console.log(`${file}: ${metric} fell ${before} -> ${after}.`);
				drops++;
			}
		}
	}
	if (rises) return 1;
	if (update && drops) writeFileSync(BASELINE, `${JSON.stringify(current, null, '\t')}\n`);
	if (!update && drops) {
		console.error('Run pnpm weeds:update to lock in the reductions.');
		return 1;
	}
	console.log(update && drops ? 'weeds: baseline lowered.' : 'weeds: baseline matched.');
	return 0;
}

try {
	process.exitCode = main(process.argv.slice(2));
} catch (error) {
	console.error(`weeds: ${error.message}`);
	process.exitCode = 2;
}
