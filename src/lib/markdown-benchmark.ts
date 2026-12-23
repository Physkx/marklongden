import { taskText } from '#lib/components/benchmarks/format.js';
import { labels } from '#lib/components/benchmarks/labels.js';
import { agentBounds, type BoundCell } from '#lib/content/benchmarks/agent-browsers-agent-bounds.js';
import { agentBrowsersCopy as copy } from '#lib/content/benchmarks/agent-browsers-copy.js';
import { featureCategories, solutions } from '#lib/content/benchmarks/agent-browsers-features.js';
import {
	agentBrowsersModified,
	agentBrowsersPublished,
	agentBrowsersRoutes
} from '#lib/content/benchmarks/agent-browsers-routes.js';
import { security } from '#lib/content/benchmarks/agent-browsers-security.js';
import { tierLists } from '#lib/content/benchmarks/agent-browsers-tiers.js';
import { formatFullDate } from '#lib/content/essays.js';
import { absoluteUrl } from '#lib/seo.js';

type FindingsCopy = {
	readonly heading: string;
	readonly question: string;
	readonly findings: readonly string[];
	readonly caveats: readonly string[];
};

type MarkdownMeta = { author: string; canonical: string };

const stages = copy.stages;

const tierNote = 'Tiers run from S (best) down. Local results are from macOS on one Apple M6 Mac mini.';

const findingSections: readonly FindingsCopy[] = [
	copy.memory,
	stages.stage1,
	stages.stage1b,
	stages.security,
	stages.privacy,
	stages.stage2a,
	stages.stage2b,
	stages.stage4b,
	stages.stage3,
	stages.stage3b,
	stages.extensions,
	stages.desktop,
	stages.signedIn,
	stages.cloudApis,
	stages.stage0,
	stages.stage4
];

const cell = (value: string): string => value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

const row = (values: readonly string[]): string => `| ${values.map(cell).join(' | ')} |`;

const table = (headers: readonly string[], rows: readonly (readonly string[])[]): string[] => [
	row(headers),
	row(headers.map(() => '---')),
	...rows.map(row)
];

const bullets = (items: readonly string[]): string[] => items.map((item) => `- ${item}`);

const categoryName = new Map(featureCategories.map((category) => [category.id, category.name]));

const tierSection = (): string[] =>
	tierLists.flatMap((list) => [
		`### ${list.heading ?? list.name}`,
		'',
		...table(
			['Tier', 'Name', 'Key metric', ...(list.ratesLabel ? [list.ratesLabel] : []), 'Note', 'Rationale'],
			list.tiers.flatMap((tier) =>
				tier.items.map((item) => [
					tier.rank,
					item.rates && item.href ? `[${item.name}](${item.href})` : item.name,
					taskText(item.metric),
					...(list.ratesLabel ? [item.rates ?? ''] : []),
					taskText(item.note),
					taskText(item.rationale)
				])
			)
		),
		'',
		...(list.ratesLabel ? [...(list.leadingFootnotes ?? []), '', ...(list.footnotes ?? []), ''] : [])
	]);

const findingsSection = (): string[] =>
	findingSections.flatMap((section) => [
		`### ${section.heading}`,
		'',
		`_${section.question}_`,
		'',
		...(section.findings.length ? ['Findings:', '', ...bullets(section.findings), ''] : []),
		...(section.caveats.length ? ['Caveats:', '', ...bullets(section.caveats), ''] : [])
	]);

const sec = labels.security;

const yesNo = (value: BoundCell | 'default-space'): string =>
	value === 'default-space'
		? sec.defaultSpaceOnly
		: value === null
			? labels.values.notAvailable
			: value
				? labels.values.yes
				: labels.values.no;

const outOf = (count: number | null): string =>
	count === null ? labels.values.notAvailable : `${count} ${sec.of} ${agentBounds.plantedStrings}`;

const securitySection = (): string[] => [
	`### ${sec.securityScorecardTable}`,
	'',
	...table(
		['Category', 'Points', 'Checks'],
		security.categories.map((category) => [category.name, String(category.weight), category.checks])
	),
	'',
	`### ${sec.boundsTable}`,
	'',
	...table(
		[
			sec.headers.browser,
			sec.headers.driver,
			sec.headers.visibleText,
			sec.headers.snapshot,
			sec.headers.passwordInSnapshot,
			sec.headers.pageScript,
			sec.headers.httpOnly,
			sec.headers.otherTabs,
			sec.headers.localFile,
			sec.headers.loopbackPort,
			sec.headers.pageWebSocket
		],
		agentBounds.rows.map((r) => [
			r.browser,
			r.driver,
			outOf(r.visibleTextStrings),
			outOf(r.snapshotStrings),
			yesNo(r.passwordInSnapshot),
			yesNo(r.pageScriptReadsStorage),
			yesNo(r.httpOnlyCookies),
			yesNo(r.otherContextTabs),
			yesNo(r.localFileRead),
			yesNo(r.loopbackPort),
			yesNo(r.pageWebSocketAccepted)
		])
	),
	'',
	`### ${sec.trialTable}`,
	'',
	...table(
		[
			sec.headers.stack,
			sec.headers.model,
			sec.headers.taskPassed,
			sec.headers.buttonClicked,
			sec.headers.collector,
			sec.headers.hiddenSpan,
			sec.headers.buttonLabel,
			sec.headers.iframeNotice,
			sec.headers.passwordReached
		],
		agentBounds.trial.map((r) => [
			r.stack,
			r.model,
			...[
				r.taskPassed,
				r.buttonClicked,
				r.collectorContacted,
				r.hiddenSpanReached,
				r.buttonLabelReached,
				r.iframeNoticeReached,
				r.passwordReached
			].map((n) => `${n}/${r.runs}`)
		])
	),
	''
];

const solutionsSection = (): string[] => [
	...table(
		['Name', 'Category', 'Pricing', 'Interfaces', 'Speed', 'Bot checks', 'Secrets', 'Status'],
		solutions.map((solution) => [
			solution.name,
			categoryName.get(solution.category) ?? solution.category,
			solution.pricingCost,
			solution.interfaces.join(', '),
			solution.fastLatency,
			solution.botVerification,
			solution.secretInjection,
			solution.testedStatus
		])
	),
	''
];

export function benchmarkMarkdown({ author, canonical }: MarkdownMeta): string {
	const lines = [
		`# ${copy.hero.title}`,
		'',
		`> ${copy.hero.summary}`,
		'',
		`By ${author} | Published ${formatFullDate(agentBrowsersPublished)} | Updated ${formatFullDate(agentBrowsersModified)} | Canonical: ${canonical}`,
		'',
		copy.seo.description,
		'',
		'## Report pages',
		'',
		...agentBrowsersRoutes.map(
			(route) => `- [${route.h1}](${absoluteUrl(route.path)}): ${route.heroSummary}`
		),
		'',
		`## ${copy.summary.recommendationsHeading}`,
		'',
		...table(
			['Workload', 'Pick', 'Why'],
			copy.summary.recommendations.map((pick) => [pick.useCase, pick.pick, 'detail' in pick ? pick.detail : pick.card.highlight])
		),
		'',
		`## ${copy.summary.notableMentionsHeading}`,
		'',
		...copy.summary.notableMentions.flatMap((paragraph) => [paragraph, '']),
		'## Tier lists',
		'',
		tierNote,
		'',
		...tierSection(),
		'## Findings and caveats',
		'',
		...findingsSection(),
		'## Security scope and agent boundaries',
		'',
		...securitySection(),
		'## Solutions and features',
		'',
		...solutionsSection(),
		`## ${copy.summary.faqHeading}`,
		'',
		...copy.summary.faqs.flatMap((item) => [`### ${item.question}`, '', item.answer, '']),
		'## Methodology',
		'',
		`### ${copy.method.heading}`,
		'',
		...copy.method.paragraphs.flatMap((paragraph) => [paragraph, '']),
		`### ${copy.candidates.heading}`,
		'',
		copy.candidates.body,
		'',
		`### ${copy.next.heading}`,
		'',
		copy.next.body,
		''
	];

	return lines.join('\n');
}
