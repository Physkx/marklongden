import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { parse } from 'svelte/compiler';
import * as ts from 'typescript/ast';
import { API } from 'typescript/sync';

using api = new API();
const ROOT = join(import.meta.dirname, '..');
const BASELINE = join(import.meta.dirname, 'comment-baseline.json');
const LANGUAGES = {
	'.ts': 'script',
	'.mjs': 'script',
	'.js': 'script',
	'.svelte': 'svelte',
	'.css': 'css',
	'.html': 'markup',
	'.sh': 'hash',
	'.yaml': 'hash',
	'.yml': 'hash',
	'.jsonc': 'jsonc'
};
const FILE_LANGUAGES = { '.gitignore': 'hash', _headers: 'hash', 'tsconfig.json': 'jsonc' };
const GLSL = /\b(void\s+main\s*\(|gl_FragColor|gl_Position|uniform\s+\w+\s+\w+|vec[234]\s*\()/;

function languageOf(file) {
	return FILE_LANGUAGES[file] ?? LANGUAGES[extname(file)];
}

export function listFiles() {
	const listed = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
		cwd: ROOT,
		encoding: 'utf8'
	});
	return [...new Set(listed.split('\0'))]
		.filter((file) => languageOf(file) && !file.startsWith('static/') && file !== 'pnpm-lock.yaml' && existsSync(join(ROOT, file)))
		.sort();
}

function scanPattern(text, from, to, pattern, kindOf) {
	const found = [];
	for (const match of text.slice(from, to).matchAll(pattern)) {
		const start = from + match.index;
		found.push({ start, end: start + match[0].length, kind: kindOf(match[0]) });
	}
	return found;
}

function cssComments(text, from, to) {
	const found = [];
	let quote = '';
	for (let i = from; i < to; i++) {
		const char = text[i];
		if (quote) {
			if (char === '\\') i++;
			else if (char === quote) quote = '';
		} else if (char === '"' || char === "'") {
			quote = char;
		} else if (char === '/' && text[i + 1] === '*') {
			const close = text.indexOf('*/', i + 2);
			const end = close === -1 || close + 2 > to ? to : close + 2;
			found.push({ start: i, end, kind: 'block' });
			i = end - 1;
		}
	}
	return found;
}

function shaderComments(text, source, node) {
	if (!GLSL.test(text.slice(node.getStart(source), node.end))) return [];
	const pieces = ts.isTemplateExpression(node)
		? [node.head, ...node.templateSpans.map((span) => span.literal)]
		: [node];
	return pieces.flatMap((piece) =>
		scanPattern(text, piece.getStart(source) + 1, piece.end - 1, /\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (raw) =>
			raw.startsWith('//') ? 'line' : 'block'
		)
	);
}

function scriptComments(text, from, to, scriptKind) {
	using retained = api.createSourceFile('file', text.slice(from, to), { scriptKind });
	const source = retained.sourceFile;
	const body = source.text;
	const found = new Map();
	const add = (start, end, kind) => {
		if (found.has(start)) return;
		found.set(start, { start, end, kind: kind === ts.SyntaxKind.SingleLineCommentTrivia ? 'line' : 'block' });
	};
	const visit = (node) => {
		if (node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode) return;
		ts.forEachLeadingCommentRange(body, node.pos, add);
		ts.forEachTrailingCommentRange(body, node.end, add);
		if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
			for (const comment of shaderComments(body, source, node)) found.set(comment.start, comment);
		}
		ts.getChildren(node, source).forEach(visit);
	};
	visit(source);
	return [...found.values()].map((comment) => ({
		...comment,
		start: comment.start + from,
		end: comment.end + from
	}));
}

function svelteComments(text) {
	const ast = parse(text, { modern: true });
	const scripts = [ast.instance, ast.module].filter(Boolean).map((script) => script.content);
	const found = scripts.flatMap((content) =>
		scriptComments(text, content.start, content.end, ts.ScriptKind.TS)
	);
	const inScript = (start) => scripts.some((content) => start >= content.start && start < content.end);
	for (const comment of ast.comments ?? []) {
		if (!inScript(comment.start)) {
			found.push({ start: comment.start, end: comment.end, kind: comment.type === 'Line' ? 'line' : 'block' });
		}
	}
	if (ast.css) found.push(...cssComments(text, ast.css.content.start, ast.css.content.end));
	JSON.stringify(ast.fragment, (_key, value) => {
		if (value?.type === 'Comment') found.push({ start: value.start, end: value.end, kind: 'html' });
		return value;
	});
	return found;
}

function hashComments(text) {
	const found = [];
	let offset = 0;
	let quote = '';
	for (const line of text.split('\n')) {
		for (let i = 0; i < line.length; i++) {
			const char = line[i];
			if (quote) {
				if (char === '\\' && quote === '"') i++;
				else if (char === quote) quote = '';
			} else if (char === '\\') {
				i++;
			} else if ((char === '"' || char === "'") && (i === 0 || /[\s=:[{(,]/.test(line[i - 1]))) {
				quote = char;
			} else if (char === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
				if (!(offset === 0 && line.startsWith('#!'))) {
					found.push({ start: offset + i, end: offset + line.length, kind: 'hash' });
				}
				break;
			}
		}
		offset += line.length + 1;
	}
	return found;
}

function jsoncComments(text) {
	const found = [];
	const scanner = ts.createScanner(false, undefined, text);
	for (let token = scanner.scan(); token !== ts.SyntaxKind.EndOfFile; token = scanner.scan()) {
		const line = token === ts.SyntaxKind.SingleLineCommentTrivia;
		if (line || token === ts.SyntaxKind.MultiLineCommentTrivia) {
			found.push({ start: scanner.getTokenStart(), end: scanner.getTokenEnd(), kind: line ? 'line' : 'block' });
		}
	}
	return found;
}

function rawComments(file, text) {
	switch (languageOf(file)) {
		case 'svelte':
			return svelteComments(text);
		case 'css':
			return cssComments(text, 0, text.length);
		case 'hash':
			return hashComments(text);
		case 'jsonc':
			return jsoncComments(text);
		case 'markup':
			return scanPattern(text, 0, text.length, /<!--[\s\S]*?-->/g, () => 'html');
		default:
			return scriptComments(text, 0, text.length, file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
	}
}

export function extract(file, text) {
	const lineStarts = [0];
	for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
	const lineOf = (offset) => {
		let low = 0;
		let high = lineStarts.length - 1;
		while (low < high) {
			const mid = (low + high + 1) >> 1;
			if (lineStarts[mid] <= offset) low = mid;
			else high = mid - 1;
		}
		return low;
	};
	const lineEnd = (line) => (line + 1 < lineStarts.length ? lineStarts[line + 1] - 1 : text.length);

	const comments = [];
	for (const raw of rawComments(file, text).sort((a, b) => a.start - b.start)) {
		const startLine = lineOf(raw.start);
		const endLine = lineOf(Math.max(raw.start, raw.end - 1));
		const standalone =
			!text.slice(lineStarts[startLine], raw.start).trim() &&
			!text.slice(raw.end, lineEnd(endLine)).trim();
		const previous = comments.at(-1);
		const joins =
			previous &&
			standalone &&
			previous.standalone &&
			previous.kind === raw.kind &&
			(raw.kind === 'line' || raw.kind === 'hash') &&
			previous.endLine + 1 === startLine + 1;
		if (joins) {
			previous.end = raw.end;
			previous.endLine = endLine + 1;
			previous.text = text.slice(previous.start, raw.end);
			continue;
		}
		comments.push({
			id: `${file}:${startLine + 1}:${raw.start - lineStarts[startLine] + 1}`,
			file,
			startLine: startLine + 1,
			endLine: endLine + 1,
			kind: raw.kind,
			standalone,
			start: raw.start,
			end: raw.end,
			text: text.slice(raw.start, raw.end)
		});
	}
	return comments;
}

function gluesTokens(left, right) {
	if (/[\w$]/.test(left) && /[\w$]/.test(right)) return true;
	return /[+\-/]/.test(left) && (left === right || (left === '/' && right === '*'));
}

export function strip(text, comments) {
	let result = text;
	for (const comment of [...comments].sort((a, b) => b.start - a.start)) {
		const lineStart = result.lastIndexOf('\n', comment.start - 1) + 1;
		const newline = result.indexOf('\n', comment.end);
		const lineStop = newline === -1 ? result.length : newline;
		const before = result.slice(lineStart, comment.start);
		const after = result.slice(comment.end, lineStop);
		if (!before.trim() && !after.trim()) {
			const head = result.slice(0, lineStart);
			let tail = result.slice(Math.min(lineStop + 1, result.length));
			const previous = head.split('\n').at(-2);
			const next = tail.split('\n', 1)[0];
			const nextBlank = tail.length > 0 && !next.trim();
			const opens = previous === undefined || !previous.trim() || /[{(\[]\s*$/.test(previous);
			if (nextBlank && opens) tail = tail.slice(next.length + 1);
			result = head + tail;
		} else if (!after.trim()) {
			result = result.slice(0, lineStart) + before.trimEnd() + result.slice(lineStop);
		} else if (!before.trim()) {
			result = result.slice(0, comment.start) + result.slice(comment.end).replace(/^[ \t]+/, '');
		} else {
			const rest = result.slice(comment.end);
			const tail = rest.replace(/^[ \t]+/, '');
			const head = result.slice(0, comment.start).replace(/[ \t]+$/, '');
			const gap = tail.length < rest.length || gluesTokens(head.at(-1), tail[0]);
			result = head + (gap ? ' ' : '') + tail;
		}
	}
	return result;
}

function inventory() {
	return listFiles().flatMap((file) => extract(file, readFileSync(join(ROOT, file), 'utf8')));
}

function normalise(text) {
	return text
		.split('\n')
		.map((line) => line.trim())
		.join('\n');
}

function lineCount(text) {
	return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}

function compare(comments) {
	const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
	const unused = new Map(Object.entries(baseline).map(([file, texts]) => [file, [...texts]]));
	const kept = {};
	const added = [];
	for (const comment of comments) {
		const text = normalise(comment.text);
		const index = unused.get(comment.file)?.indexOf(text) ?? -1;
		if (index === -1) {
			added.push(comment);
			continue;
		}
		unused.get(comment.file).splice(index, 1);
		(kept[comment.file] ??= []).push(text);
	}
	return { kept, added, unused: [...unused].flatMap(([file, texts]) => texts.map((text) => ({ file, text }))) };
}

function check(comments) {
	const { added, unused } = compare(comments);
	for (const comment of added) {
		console.error(`${comment.id}: new comment: ${comment.text.split('\n')[0].trim()}`);
	}
	for (const { file, text } of unused) {
		console.error(`${file}: unused baseline entry: ${text.split('\n')[0]}`);
	}
	if (added.length) console.error('\nComments are banned. Delete the new ones; a decision goes in docs/adr.');
	if (unused.length) console.error('\nLock the deletions in: pnpm lint:comments --prune');
	if (added.length || unused.length) return 1;
	console.log(`lint-comments: OK (${comments.length} grandfathered comments)`);
	return 0;
}

function prune(comments) {
	const { kept } = compare(comments);
	writeFileSync(BASELINE, `${JSON.stringify(kept, null, '\t')}\n`);
	console.log(`Baseline: ${Object.values(kept).flat().length} grandfathered comments.`);
	return 0;
}

function stripIds(comments, ids) {
	const wanted = new Set(ids);
	const known = new Set(comments.map((comment) => comment.id));
	const unknown = ids.filter((id) => !known.has(id));
	if (unknown.length) {
		console.error(`Unknown comment ids:\n  ${unknown.join('\n  ')}`);
		return 1;
	}
	let lines = 0;
	for (const file of new Set(comments.filter((comment) => wanted.has(comment.id)).map((comment) => comment.file))) {
		const path = join(ROOT, file);
		const text = readFileSync(path, 'utf8');
		const stripped = strip(
			text,
			comments.filter((comment) => comment.file === file && wanted.has(comment.id))
		);
		lines += lineCount(text) - lineCount(stripped);
		writeFileSync(path, stripped);
	}
	console.log(`Deleted ${wanted.size} comments, ${lines} lines.`);
	return 0;
}

function estimate(comments) {
	let before = 0;
	let after = 0;
	for (const file of listFiles()) {
		const text = readFileSync(join(ROOT, file), 'utf8');
		before += lineCount(text);
		after += lineCount(strip(text, comments.filter((comment) => comment.file === file)));
	}
	console.log(JSON.stringify({ comments: comments.length, lines: before, linesShed: before - after }));
	return 0;
}

if (import.meta.main) {
	const [flag, argument] = process.argv.slice(2);
	const comments = inventory();
	const commands = {
		undefined: () => check(comments),
		'--list': () => (console.log(JSON.stringify(comments, null, '\t')), 0),
		'--prune': () => prune(comments),
		'--estimate': () => estimate(comments),
		'--strip': () => stripIds(comments, JSON.parse(readFileSync(argument, 'utf8')))
	};
	if (commands[flag]) {
		process.exitCode = commands[flag]();
	} else {
		console.error('Usage: lint-comments.mjs [--list | --prune | --estimate | --strip <ids.json>]');
		process.exitCode = 2;
	}
}
