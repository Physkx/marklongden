export type SortDirection = 'ascending' | 'descending';

type ParsedValue =
	| { kind: 'missing' }
	| { kind: 'number'; primary: number; secondary: number; tertiary: number }
	| { kind: 'text'; text: string };

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const MISSING_RE =
	/^(?:|[-—–]|n\/a(?:\*\d*)?|no reading|not found|none|warm-up held|on hold|held(?:\b|\*).*|unverified|not eligible|not run|incompatible)$/i;

const VERSION_RE = /^v?\d+\.\d+\.\d/;

const STATUS_FRACTION_RE =
	/^(?:fail|unsupported|needs human|pass)\s+(\d+)\/(\d+)(?:\*\d+)?(?:\s*\(([^)]+)\))?$/i;

const FRACTION_RE = /^(\d+)\/(\d+)(?:\*\d+)?(?:\s*\(([^)]+)\))?$/;

const LEADING_NUMBER_RE = /^[~≈$<>]*\s*([+-−]?\d[\d,]*(?:\.\d+)?)(?:\s*(ms|s|KiB|MiB|GiB|KB|MB|GB|k)\b)?/i;

const PAREN_DURATION_RE = /([+-−]?\d[\d,]*(?:\.\d+)?)\s*(ms|s)\b/i;

const UNIT_SCALE: Record<string, number> = {
	ms: 0.001,
	s: 1,
	k: 1_000,
	kb: 1_000,
	kib: 1_024,
	mb: 1_000_000,
	mib: 1_048_576,
	gb: 1_000_000_000,
	gib: 1_073_741_824
};

function parseNumberToken(token: string): number {
	return Number(token.replaceAll(',', '').replace('\u2212', '-'));
}

function parseParenDuration(detail: string | undefined): number {
	if (!detail) return 0;
	const match = PAREN_DURATION_RE.exec(detail);
	if (!match) return 0;
	const value = parseNumberToken(match[1]);
	const scale = UNIT_SCALE[match[2].toLowerCase()] ?? 1;
	return value * scale;
}

export function parseSortValue(raw: string, numeric: boolean): ParsedValue {
	const text = raw.replace(/\s+/g, ' ').trim();
	if (MISSING_RE.test(text)) {
		return { kind: 'missing' };
	}

	if (!numeric) {
		return { kind: 'text', text };
	}

	if (VERSION_RE.test(text)) {
		return { kind: 'text', text };
	}

	const fractionMatch = STATUS_FRACTION_RE.exec(text) ?? FRACTION_RE.exec(text);
	if (fractionMatch) {
		const numerator = Number(fractionMatch[1]);
		const denominator = Number(fractionMatch[2]);
		if (denominator > 0 && numerator <= denominator) {
			return {
				kind: 'number',
				primary: numerator / denominator,
				secondary: numerator,
				tertiary: parseParenDuration(fractionMatch[3])
			};
		}
	}

	const numberMatch = LEADING_NUMBER_RE.exec(text);
	if (numberMatch) {
		const base = parseNumberToken(numberMatch[1]);
		if (Number.isFinite(base)) {
			const unit = numberMatch[2]?.toLowerCase();
			const scale = unit ? (UNIT_SCALE[unit] ?? 1) : 1;
			return { kind: 'number', primary: base * scale, secondary: 0, tertiary: 0 };
		}
	}

	return { kind: 'text', text };
}

export function compareParsedValues(
	a: ParsedValue,
	b: ParsedValue,
	direction: SortDirection
): number {
	if (a.kind === 'missing' && b.kind === 'missing') return 0;
	if (a.kind === 'missing') return 1;
	if (b.kind === 'missing') return -1;

	const factor = direction === 'ascending' ? 1 : -1;

	if (a.kind === 'number' && b.kind === 'number') {
		if (a.primary !== b.primary) return (a.primary - b.primary) * factor;
		if (a.secondary !== b.secondary) return (a.secondary - b.secondary) * factor;
		if (a.tertiary !== b.tertiary) return (a.tertiary - b.tertiary) * factor;
		return 0;
	}

	if (a.kind === 'number') return -1;
	if (b.kind === 'number') return 1;

	return collator.compare(a.text, b.text) * factor;
}

export function cellAtColumn(
	row: HTMLTableRowElement,
	colIndex: number
): HTMLTableCellElement | null {
	let current = 0;
	for (const cell of row.cells) {
		const span = cell.colSpan || 1;
		if (colIndex >= current && colIndex < current + span) {
			return cell;
		}
		current += span;
	}
	return null;
}

export function sortTableRows(
	tbody: HTMLTableSectionElement,
	colIndex: number,
	numeric: boolean,
	direction: SortDirection
): number {
	const items = Array.from(tbody.rows, (row, index) => {
		const cell = cellAtColumn(row, colIndex);
		const raw = cell?.dataset.value ?? cell?.textContent ?? '';
		return { row, index, value: parseSortValue(raw, numeric) };
	});

	items.sort((a, b) => compareParsedValues(a.value, b.value, direction) || a.index - b.index);

	const canMoveBefore =
		typeof Element !== 'undefined' && Object.hasOwn(Element.prototype, 'moveBefore');
	const container = tbody as HTMLTableSectionElement & {
		moveBefore?: (node: Node, child: Node | null) => void;
	};
	const trailingAnchor = tbody.lastChild?.nodeType === Node.COMMENT_NODE ? tbody.lastChild : null;

	for (const item of items) {
		if (canMoveBefore && container.moveBefore) {
			container.moveBefore(item.row, trailingAnchor);
		} else if (trailingAnchor) {
			tbody.insertBefore(item.row, trailingAnchor);
		} else {
			tbody.append(item.row);
		}
	}

	return items.length;
}
