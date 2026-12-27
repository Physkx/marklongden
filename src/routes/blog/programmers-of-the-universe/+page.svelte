<script lang="ts">
	import { resolve } from '$app/paths';
	import Film from '#lib/components/Film.svelte';
	import EssayBackdrop from '#lib/components/EssayBackdrop.svelte';
	import Plate from '#lib/components/Plate.svelte';
	import ReadingSpine from '#lib/components/ReadingSpine.svelte';
	import SeoHead from '#lib/components/SeoHead.svelte';
	import type { Snippet } from 'svelte';
	import {
		formatFullDate,
		programmersOfTheUniverse as essay,
		sectionBodyName,
		type EssaySectionBodyName
	} from '#lib/content/essays.js';
	import { essaySlug, essaySpine } from '#lib/content/site-index.js';
	import { programmersOfTheUniverseSeo } from '#lib/seo.js';

	let article = $state.raw<HTMLElement | null>(null);

	const slug = essaySlug(essay.href);

	const bodies: Record<EssaySectionBodyName<typeof essay>, Snippet> = {
		s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s13, s14, s15, s16, s17
	};
</script>

<SeoHead seo={programmersOfTheUniverseSeo} />

<EssayBackdrop avoid={article} />
<ReadingSpine entries={essaySpine(essay)} label="Reading progress" />

<main>
<article class="page essay" data-liquid-still bind:this={article}>

<header class="cover">
  <h1 data-morph="title-{slug}">{essay.title}</h1>
  <div class="subtitle">{essay.subtitle}</div>
  <hr class="cover-rule">
  <div class="edition">
    <div class="byline">Written by <a href={resolve('/')} translate="no">Mark Longden</a></div>
    <div class="article-dates">
      Published <time datetime={essay.published}>{formatFullDate(essay.published)}</time>
    </div>
  </div>
  <figure class="cover-figure" aria-label="Ouroboros infinity" data-morph="plate-{slug}">
    <Plate name="fig-cover" class="fig-plate" />
  </figure>
  <div class="epigraph">&ldquo;God became man so that man might become God.&rdquo;<span class="epigraph-source">- St. Athanasius, On the Incarnation of Christ</span></div>
</header>

<nav class="toc" aria-label="Contents">
  <div class="toc-title">Contents</div>
  <ol>
    {#each essay.sections as section (section.id)}
      <li><span class="n">{section.numeral.toLowerCase()}</span><a href="#{section.id}">{section.title}</a></li>
    {/each}
  </ol>
</nav>

{#each essay.sections as section (section.id)}
<section id={section.id}>
  <div class="sec-label">Section {section.numeral}</div>
  <h2><span class="numeral">{section.numeral}.</span>{section.title}</h2>
  {@render bodies[sectionBodyName(section.id)]()}
</section>
{/each}

<footer class="coda">
  <svg viewBox="0 0 240 100" width="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Infinity">
    <path d="M120,50 C100,18 30,18 30,50 C30,82 100,82 120,50 C140,18 210,18 210,50 C210,82 140,82 120,50 Z"
          fill="none" stroke="var(--fg-muted)" stroke-width="1.6"/>
  </svg>
  <div class="provenance">References: Nikolai Kardashev's outward scale (1964) and John Barrow's inward scale, ending at &Omega;&#8315; (Impossibility, 1998); Enrico Fermi's question (1950) and Robin Hanson's Great Filter (1996); Hugh Everett's branching wavefunction (1957); John Bell's theorem (1964), the experiments of John Clauser, Alain Aspect, and Anton Zeilinger (Nobel Prize in Physics, 2022), and the cosmic Bell test with quasar light (Rauch and colleagues, <a href="https://arxiv.org/abs/1808.05966" target="_blank" rel="noopener noreferrer">Physical Review Letters</a>, 2018); James Hartle and Stephen Hawking's wave function of the universe (1983); Max Tegmark's Mathematical Universe Hypothesis (<a href="https://arxiv.org/abs/0704.0646" target="_blank" rel="noopener noreferrer">The Mathematical Universe</a>, 2007 preprint, published 2008), multiverse hierarchy (<a href="https://arxiv.org/abs/astro-ph/0302131" target="_blank" rel="noopener noreferrer">Parallel Universes</a>, 2003), and work on AI alignment and risk (<a href="https://futureoflife.org/ai/superintelligence-survey/" target="_blank" rel="noopener noreferrer">Life 3.0</a>, 2017); Roger Penrose's conformal cyclic cosmology (Cycles of Time, 2010), the initial-entropy figure it was built to discharge and his G&ouml;delian case against computational minds (The Emperor's New Mind, 1989; Shadows of the Mind, 1994), and orchestrated objective reduction with Stuart Hameroff (1994 onwards), with related microtubule research (Kalra and colleagues, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10037452/" target="_blank" rel="noopener noreferrer">ACS Central Science</a>, 2023; Babcock and colleagues, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11075083/" target="_blank" rel="noopener noreferrer">Journal of Physical Chemistry B</a>, 2024; Khan and colleagues, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11363512/" target="_blank" rel="noopener noreferrer">eNeuro</a>, 2024; Mike Wiest, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12060853/" target="_blank" rel="noopener noreferrer">Neuroscience of Consciousness</a>, 2025; Huang and colleagues, <a href="https://doi.org/10.1016/j.neuropharm.2026.110834" target="_blank" rel="noopener noreferrer">Neuropharmacology</a>, 2026); the holographic principle ('t Hooft, 1993; Susskind, 1995), together with the string landscape that arrived alongside them (Bousso and Polchinski, 2000; Susskind, 2003) and its critics (Woit, Not Even Wrong, 2006; Smolin, The Trouble with Physics, 2006; Hossenfelder, Lost in Math, 2018); Stephen Wolfram's computational universe (A New Kind of Science, 2002), the Wolfram Physics Project and the ruliad (2020 onwards), and his observer account of consciousness (2021); Philip Anderson on emergence (More Is Different, 1972); Steven Weinberg's anthropic bound on the cosmological constant (1987) and the Planck mission's inventory of the dark sector (2018); Louis Crane's meduso-anthropic principle (1994) and Andrei Linde's hard art of universe creation (1992); John Wheeler's participatory universe and it from bit (1989), with the delayed-choice experiment realised by Jacques and colleagues (2007); John Conway's Game of Life (1970); the bootstrap paradox, named for Robert Heinlein's By His Bootstraps (1941); Kyle and Sarah from <em>The Terminator</em>; Stephen Hawking, A Brief History of Time (1988); Bertrand Russell, The Analysis of Matter (1927); Arthur Eddington, The Nature of the Physical World (1928); Erwin Schrödinger, Mind and Matter (1958); Max Planck, interview with J. W. N. Sullivan (The Observer, 25 January 1931); Christof Koch on graded experience in single cells (The Feeling of Life Itself, 2019); Ned Block's China brain (Troubles with Functionalism, 1978); Michael Gazzaniga on the left-hemisphere interpreter (The Social Brain, 1985); Peter Godfrey-Smith, Other Minds (2016); Claude Shannon, A Mathematical Theory of Communication (1948); the Brihadaranyaka Upanishad (1.4.1-3, translated by F. Max M&uuml;ller, 1884); Margaret Cavendish, Philosophical Letters (1664); and St. Athanasius of Alexandria, On the Incarnation (c. 318).</div>
  <div class="author">
    <img src="/mark-longden.jpg" alt="Mark Longden" width="72" height="72" loading="lazy">
    <div>
      <div class="author-name"><a href={resolve('/')} translate="no">Mark Longden</a></div>
      <div class="author-title">IT Architect</div>
    </div>
  </div>
</footer>

</article>
</main>

{#snippet s1()}
  <p>Begin with a single point. It has no width, no weight, no edge, and there is no way to know where it exists. Set it moving and bend its path until it meets again, and you have built the oldest machine in existence. <span class="loop-instruction">A loop carries only one instruction: <em>again</em>,</span></p>
  <figure aria-label="A zoom outward through nested rings, from the spool to the cosmic web, which opens into a tree and falls back through the atom to the spool">
    <Film name="fig-scales" class="fig-plate" autoplay={false} />
  </figure>
  <p>Every civilisation that looks up at the stars eventually arrives at the same question. The laws of the universe are balanced so finely that atoms can gather, stars can ignite, planets can cool, chemistry can complexify, and consciousness can evolve to ask the same question itself: <em>Why is it like this?</em></p>
  <p>The oldest answer is a creator: a being who set the rules, tuned the dials, and pressed <em>run</em>. It has an obvious problem. Who created the creator? The chain of explanation retreats without end: an <a href="https://www.youtube.com/watch?v=SOTf-3HoUic" target="_blank" rel="noopener noreferrer">infinite regression</a> of creators, each leaning on the last, with no first hand and no foundation. The modern answer is colder: the universe simply <em>is</em>, and life flickers on simply because the conditions happen to allow it.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;Would it otherwise have remained a play before empty benches, not existing for anybody?&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Erwin_Schr%C3%B6dinger" target="_blank" rel="noopener noreferrer">Erwin Schrödinger</a>, Mind and Matter</figcaption>
  </figure>
  <p>There is another possibility, stranger and more intimate. What if the universe itself, through life and intelligence, is the composer of its own score: a self-writing cosmos where creation and creator are the same entity, one presence viewed from different points in time. This idea is centred around the concept of <strong>recursion</strong>: a reality that, once evolved enough, learns to read, understand, simulate, and perhaps even generate the very architecture that produced it.</p>
  <p>Some of what follows rests on established science: emergence, computation, the geometry of light, fine-tuning, and the silent sky. The rest is speculative: artificial universe creation, Crane's meduso-anthropic principle, Barrow's inward ladder, Penrose's aeons, and competing accounts of mind. What draws me are the possible connections between them. Their apparent fitting together is what interests me; whether nature really closes the circle remains to be seen.</p>
{/snippet}

{#snippet s2()}
  <p>At its deepest level, reality is made of relationships. Every constant, every law, every event can be expressed mathematically: mass, charge, distance, curvature, spin, probability, information, entropy.</p>
  <p><a href="https://en.wikipedia.org/wiki/Max_Tegmark" target="_blank" rel="noopener noreferrer">Max Tegmark</a> follows that clue to its edge in his Mathematical Universe Hypothesis: the universe is not merely described by mathematics; it <em>is</em> a mathematical structure. Physics keeps confirming the same thing: complexity <em>emerges from simplicity</em>. A handful of bare relations, left to answer one another across time, unfold into everything from hydrogen clouds, to music, to human thought.</p>
  <p>This intuition - that complexity grows from something simple - is far older than the equations that now echo it. Twenty-four centuries ago, in the <em>Tao Te Ching</em>, <a href="https://en.wikipedia.org/wiki/Laozi" target="_blank" rel="noopener noreferrer">Lao Tzu</a> traced creation along the very same thread: a nameless stillness, then distinction waking within it, then everything that exists arising from that initial distinction. A minimal seed unfolds into the whole.</p>
  <figure aria-label="A seed opened flat with a whole tree standing in it and a single seed hanging from one branch">
    <Plate name="fig-seed" class="fig-plate" />
    <figcaption>A tree stands in the seed it grew from, bearing the seed it will grow from.</figcaption>
  </figure>
  <p>From here I take a further step: perhaps the universe's unfolding is computation. Simple rules can generate immense structure, and within that structure matter can organise into beings able to discover the rules. Mathematics becomes not only what the universe <em>is</em>, but what the universe <em>does</em>.</p>
  <p class="tight-wrap">In our sharpest theories of quantum gravity, the information held inside a volume of space is governed not by its interior bulk but by the skin around its surface: a three-dimensional world written completely across a two-dimensional surface: The <strong>Holographic Principle</strong>. From this perspective, code stops being just a comparison to computers and starts looking like the real foundation of the universe.</p>
  <p>Long before physicists wondered what a black hole's edge holds, Buddhist thinkers were exploring a similar idea. Nagarjuna argued that nothing exists on its own; everything only exists through its connections to everything else. Later, the <em>Avatamsaka Sutra</em> illustrated this with Indra's Net - a cosmic web with a jewel at every knot, where each jewel endlessly reflects every other jewel in the net. In the 1990s, physicists stumbled onto a comparable puzzle about how a boundary relates to the whole by studying black hole entropy. These two traditions have nothing to do with each other, yet both arrive at the same core insight: the whole is contained within the part.</p>
  <figure aria-label="Nested self-similar frames">
    <Plate name="fig-frames" class="fig-plate" />
    <figcaption>An infinite recession of frames, each image contained within the one before it. Where a rule can describe itself, structure folds inward without end.</figcaption>
  </figure>
  <p>Remove time and the entire cosmos settles into a single unmoving geometry, an equation in which every event that will ever happen already <em>is</em>. The arrow of time reveals the geometry one slice at a time, similar to the way a needle reads a groove in a CD, to play music. In this light, reality starts to look less like lifeless matter simply being pushed around, and more like a living equation reading itself aloud.</p>
{/snippet}


{#snippet s3()}
  <p>An emergent property appears only when simpler parts interact in sufficiently complex ways. One water molecule is not wet; wetness emerges from countless molecules together. One neuron does not think; thought emerges from networks of them.</p>
  <figure>
    <img
      class="fig-image"
      src="/fig-web-and-mind.webp"
      alt="Cosmic dark-matter filament threads in deep indigo and warm gold on the left flowing across a dark void into golden branching cerebellar neural filaments on the right."
      width="1920"
      height="1080"
      loading="lazy"
    >
    <figcaption>From microscopic brain cells to massive clusters of galaxies, nature builds strikingly similar webs - hinting at a single design rule working at both the smallest and largest scales.</figcaption>
  </figure>
  <p>The same principle climbs every rung of existence. Physics gives rise to chemistry, chemistry to biology, biology to consciousness, consciousness to culture and technology. Each new level depends utterly on the one beneath it, yet once it appears it follows patterns that cannot be read or understood from the parts alone. A mind is made of matter, but psychology is not particle physics. A civilisation is made of people, but history cannot be predicted from a single cell.</p>
  <p>The physicist <a href="https://en.wikipedia.org/wiki/Philip_W._Anderson" target="_blank" rel="noopener noreferrer">Philip Anderson</a> gave this its canonical statement in 1972, in a paper called <em>More Is Different</em>. His point was blunt. The ability to reduce everything to simple fundamental laws does not imply the ability to start from those laws and reconstruct the universe. At every level of complexity, entirely new properties appear, and understanding them is research as fundamental as any other. Reductionism, in other words, can be completely true and still useless as a method. That concession is what makes the rest of this argument possible. If every level above particle physics were merely bookkeeping, nothing could emerge that the equations did not already contain. Knowing that the parts belong together is not the same as being able to reassemble them.</p>
  <figure aria-label="Metamorphosis from lattice to wings">
    <Film name="fig-metamorphosis" class="fig-plate" autoplay={false} />
    <figcaption>Metamorphosis: a rigid lattice loosens into rhythm, rhythm resolves into wings, and wings disperse into open sky. Matter becomes life; life becomes mind.</figcaption>
  </figure>
{/snippet}

{#snippet s4()}
  <p>I do not think life is an accident. Consciousness is the program becoming aware of itself. It is what the rules permit when they run long enough: matter folded into a shape capable of asking what matter is.</p>
  <p>Your thoughts, emotions, and sense of will are emergent behaviours of the underlying logic. What we call <em>free will</em> may be the experience of complexity so vast that prediction breaks down from the inside, even when every step follows the rules perfectly. A choice is not unreal because it has causes, any more than a tree is unreal because it grew from a seed. I take free will to be freedom <em>through</em> complexity. A simple object reacts, an organism adapts, a conscious being reflects, and a sufficiently complex mind doesn't just react to its circumstances - it can actively rewrite the rules behind its decisions.</p>
  <p>To a machine, a loop is nothing more than a jump backward, executed over and over without tiring. Yet behind that humble jump hides an abyss. In 1936 <a href="https://en.wikipedia.org/wiki/Alan_Turing" target="_blank" rel="noopener noreferrer">Alan Turing</a> proved that no algorithm can look at every possible loop from the outside and foretell whether it will eventually halt or run forever. Some loops refuse every shortcut; the only way to discover their fate is to let them run.</p>
  <p>In 1970 <a href="https://en.wikipedia.org/wiki/John_Horton_Conway" target="_blank" rel="noopener noreferrer">John Conway</a> set out the rules for the <strong>Game of Life</strong>: a grid of cells, each one alive or dead, governed by a handful of rules about their neighbours. Out of these rules walk travellers that cross the board, oscillators that breathe in place, factories that stamp out fresh patterns without end, and structures rich enough to compute anything a machine can compute. Given the starting grid, everything that follows is already fixed. Yet the only way to learn what a given grid does is to let it run. Determinism underneath and random chaos on the surface are one fact seen from two distances.</p>
  <figure class="fig-linked" aria-label="A Game of Life board resolved into an engraved face">
    <Film name="fig-conway" class="fig-plate" />
    <a class="fig-link" href={resolve('/game-of-life')}>Play Game of Life</a>
    <figcaption>A sparse board, a few rules about neighbours, and nothing else. Run it forward and pattern blooms out of the stones; run it long enough and the pattern is looking back. The only way to know was to let it run.</figcaption>
  </figure>
  <p><a href="https://en.wikipedia.org/wiki/Stephen_Wolfram" target="_blank" rel="noopener noreferrer">Stephen Wolfram</a> calls this <em>computational irreducibility</em>: for most systems, there is no shortcut to predicting what comes next, not even for a mind that holds every rule. Because of this, a universe that strictly follows rules can still feel genuinely unscripted from the inside, and the heavy feeling of making a choice might just be what it feels like to be a conscious mind inside. Complexity explains why we can't see the next moment in advance. It doesn't explain why there is an "inside" perspective waiting for the next moment at all. This is the hard problem of consciousness.</p>
  <figure aria-label="A cellular grid growing into foliage, an eye, and a human profile">
    <Plate name="fig-life" class="fig-plate" />
    <figcaption>As complexity rises the grid's lines become root, leaf, eye, and mind: complexity still carrying the simple rule that generated it.</figcaption>
  </figure>
{/snippet}


{#snippet s5()}
  <p>Here is the crux. The constants of nature - the speed of light, gravity, the charge of an electron, Planck&rsquo;s constant, and the cosmological constant - appear perfectly tuned to allow life. Change any one of them by just a tiny fraction, and the universe becomes completely lifeless. Picture five dials on a single control panel, one for each of those constants, with half-formed worlds waiting behind every other setting. The markings on those dials have to be razor-thin, because the narrow range that allows anything to exist at all leaves almost no room for error.</p>
  <figure aria-label="The constants of nature as calibrated dials">
    <Plate name="fig-tuning" class="fig-plate" />
    <figcaption>Five dials on a single panel, one for each constant named above, and behind them the half-drawn worlds that every other setting produces. The scales are finely graduated because they have to be: the band that permits anything at all is narrow.</figcaption>
  </figure>
  <p>If gravity were slightly stronger, stars would burn out too quickly. If the strong nuclear force were marginally weaker, atoms could not hold together. If the cosmological constant were a little larger, space would have flown apart too fast for galaxies to form. This delicate balance is known as the <strong>fine-tuning problem</strong>.</p>
  <p>The cosmological constant presents a particularly severe complication to the fine-tuning problem. When physicists calculate how much energy empty space should hold, their math predicts a number with 123 more zeros than what we actually see in space. Even with more careful calculations, the gap stays huge. The big puzzle is why the real amount of energy is so tiny compared to what our theories expect.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;I think I would say that the universe has a purpose, it's not somehow just there by chance ... some people, I think, take the view that the universe is just there and it runs along - it's a bit like it just sort of computes, and we happen somehow by accident to find ourselves in this thing. But I don't think that's a very fruitful or helpful way of looking at the universe, I think that there is something much deeper about it.&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Roger_Penrose" target="_blank" rel="noopener noreferrer">Sir Roger Penrose</a></figcaption>
  </figure>
  <p>Roger Penrose asked not about the constants but about the starting condition: how precisely the initial state had to be selected for entropy to have been low enough at the beginning to permit an arrow of time at all. His answer is a figure that is far bigger than the count of every particle in the universe, and so extreme it hardly feels like a real number at all. The required precision is roughly one part in 10<sup>10<sup>123</sup></sup>.</p>
  <p>Against fine-tuning on that scale, two answers are taken seriously.</p>
  <figure aria-label="A bubble holding galaxies and one small living world, among countless barren bubbles receding to the horizon">
    <Plate name="fig-multiverse" class="fig-plate" />
    <figcaption>Across a population with different constants, observers could arise only where the conditions permit them.</figcaption>
  </figure>
  <p><strong>A multiverse.</strong> Perhaps there are countless universes, each with different constants, and we simply inhabit one of the rare ones compatible with life. This is <em>anthropic reasoning</em>: only in a universe capable of producing observers can observers exist to notice anything. We could not have found ourselves anywhere else, because anywhere else there would be no &ldquo;ourselves&rdquo; to do the finding. Our existence is then a selection effect: the one habitable island we were always going to wash up on, in an immense and otherwise barren ocean of possibility.</p>
  <p>One proposed multiverse comes from string theory, though it arrived as a failure rather than a discovery. String theory was sold on a bold promise: that it would prove why the constants of nature have their exact values, leaving nothing left to chance. Instead, it delivered the exact opposite. The theory&rsquo;s extra dimensions can be folded up in roughly 10<sup>500</sup> different ways - a 1 followed by 500 zeros - and newer estimates put that number even higher. Physicist <a href="https://en.wikipedia.org/wiki/Peter_Woit" target="_blank" rel="noopener noreferrer">Peter Woit</a> summed it up best: no matter what we observe in the universe, string theory can be tweaked to fit it. A theory that explains every possible outcome doesn't explain anything. Instead of explaining why nature's numbers are set the way they are, it just kept inventing excuses for them being set. To date, string theory hasn't made a single confirmed prediction, and its closest testable cousin, supersymmetry, has yet to show up in any observations at the Large Hadron Collider. None of this proves that string theory or other multiverse theories are wrong, but it stands as a clear warning - just because the mathematics checks out and is elegant does not mean it applies to our reality.</p>
  <p>That warning applies equally here. Whatever beauty you may find in my argument is no evidence that it is true, and my attraction to it gives it no claim on how the universe actually works.</p>
  <figure aria-label="A single universe containing galaxies and one small living world, held within interlocking astronomical rings">
    <Plate name="fig-one-universe" class="fig-plate" />
    <figcaption>A single universe held in interlocking rings, galaxies above and one small living world below. With no others to draw from, the apparent precision remains a question: whether the fit is chance, necessity or intention.</figcaption>
  </figure>
  <p><strong>A singular universe.</strong> Perhaps ours is the only one. If so, the odds of these constants aligning by blind chance become staggeringly small, so small that &ldquo;coincidence&rdquo; starts to strain under its own weight, and the precision starts to resemble something like intent.</p>
  <p>Intent, though, has a scheduling problem. Tuning a constant means changing it, and change takes time: a "before" when the dial read one value or zero value, and an "after" when it reads another. Yet time begins with the universe. There is no earlier moment when the setting could have been made, and no clock to measure the act. Any tuner would have to work before "before" existed. The demand defeats itself, which is usually taken as the end of the argument. I think it is the start of a better one.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;The world was made, not in time, but simultaneously with time.&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Augustine_of_Hippo" target="_blank" rel="noopener noreferrer">St. Augustine</a>, City of God XI.6</figcaption>
  </figure>
{/snippet}

{#snippet s6()}
  <p>Now imagine the furthest reach of evolution: life that comes to understand the code of its own universe completely. Such beings would no longer merely observe the cosmos. By grasping and reproducing the mathematical framework beneath existence, they might learn to <em>instantiate</em> it: to set the constants, shape the dimensions, and breathe life into new domains of space and time.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;Even if there is only one possible unified theory, it is just a set of rules and equations. What is it that breathes fire into the equations and makes a universe for them to describe?&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Stephen_Hawking" target="_blank" rel="noopener noreferrer">Stephen Hawking</a>, A Brief History of Time</figcaption>
  </figure>
  <p>The mathematician <a href="https://en.wikipedia.org/wiki/Louis_Crane" target="_blank" rel="noopener noreferrer">Louis Crane</a> proposed a close precursor to this idea in 1994. His <a href="https://arxiv.org/pdf/hep-th/9402104" target="_blank" rel="noopener noreferrer">meduso-anthropic principle</a> asks what follows if advanced civilisations manufacture black holes and those black holes give rise to baby universes. A technology developed for energy or research could also become a means of cosmic reproduction. The name comes from the alternating polyp and medusa stages of certain jellyfish: each produces the other. In Crane's analogy, universes produce intelligence, and intelligence helps produce universes.</p>
  <p>Building on <a href="https://en.wikipedia.org/wiki/Lee_Smolin" target="_blank" rel="noopener noreferrer">Lee Smolin</a>'s cosmological natural selection, Crane suggested that universes producing successful black-hole makers could leave more descendants. Intelligence would then participate in the process that favours the conditions for its own emergence. My question is whether the whole lineage could sustain the conditions of its own existence without a first maker.</p>
  <p><a href="https://en.wikipedia.org/wiki/Andrei_Linde" target="_blank" rel="noopener noreferrer">Andrei Linde</a>'s 1992 paper conceded the difficulty without conceding the impossibility: the hard art of universe creation. The conclusions are provisional and the energies involved are absurd. Making a universe is not a category error. It is an engineering problem nobody currently knows how to solve.</p>
  <p>And here the loop tightens into paradox. If intelligent life arises in even one universe, and if it goes on to generate others, then perhaps our universe is itself the offspring of exactly such a process. The line between parent and child dissolves: the creators are the created, and the program writes itself.</p>
  <figure aria-label="Two hands emerging from paper and drawing each other's forearms into existence">
    <Plate name="fig-hands" class="fig-plate" />
    <figcaption>Each hand draws the hand that brings the other into being. Creator and creation are not two beings but one closed act.</figcaption>
  </figure>
  <p>My claim is not that physics has demonstrated the existence of a cosmic programmer. It is narrower and conditional. If physical law can produce intelligence; if intelligence can eventually manipulate the deepest structure from which physical worlds emerge, and thereby establish the laws and constants of a successor universe; and if cosmology permits structure or information to pass from one cosmic generation to another, then creation need not require a creator outside the system. The creator could be something the system eventually produces.</p>
  <p>That creator has been described before. The Gnostic writings recovered at Nag Hammadi speak of a <strong>demiurge</strong>: a craftsman who shapes the material world and takes himself to be its sole author. In the <em>Apocryphon of John</em> he says so aloud, &ldquo;I am God and there is no other God beside me&rdquo;, and the text is unambiguous that he is mistaken. He is himself the product of something prior, and his failing is not malice but ignorance. He does not know he was made. Set the theology aside and a structural claim is left standing: a creator can be entirely real, entirely responsible for the world it fashions, and still be a link in a chain rather than its first term. Whoever wrote that had no physics and needed none. They were reasoning about what it would mean to be a maker inside a loop, and I think they got the answer right.</p>
  <figure aria-label="A lion-headed serpent coiled through an impossible figure, a world in its keeping">
    <Plate name="fig-demiurge" class="fig-plate" />
    <figcaption>The demiurge as the Apocryphon of John draws him, a lion in the head of a serpent, coiled through a figure that cannot exist, with a world in his keeping. He takes himself for its author.</figcaption>
  </figure>
  <p>Storytellers arrived at the shape long before physicists did, and left it a name: the <strong>bootstrap paradox</strong>. Kyle hands Sarah a pen on the first of July and asks her to return it in five days. On the sixth she gives it back. He then travels to the first of July and hands her the pen, with the same instruction. Every step is accounted for. The pen is never lost, never duplicated, never unexplained at any particular moment in its history. Now ask where it came from. Nobody made it. No factory stamped it, no hand first closed around it. It exists because it exists, held in being by nothing but the circuit it runs. It has bootstrapped itself into existence.</p>
  <figure aria-label="A Penrose tribar with a scrolling grid along its three impossible faces">
    <Film name="fig-tribar" class="fig-plate" />
    <figcaption>Three beams, each plainly resting on the next, closing into a loop that cannot exist in three dimensions yet is consistent in two. Every local step is lawful; the whole has no first link.</figcaption>
  </figure>
  <p>The physicists did arrive eventually. <a href="https://en.wikipedia.org/wiki/John_Archibald_Wheeler" target="_blank" rel="noopener noreferrer">John Wheeler</a>, who gave the black hole its name, spent his last decades contemplating what he called the <strong>participatory universe</strong>, sketching it as a <strong>self-excited circuit</strong>: a capital U with an eye grown out of one arm, turned back to gaze upon the tail it sprang from. The tail is the infancy of the cosmos; the eye is what the cosmos eventually grew; and the gaze reaches back across the chasm to help bring the beginning into focus. He compressed the intuition into three words, <em>it from bit</em>: no elementary phenomenon is a phenomenon until it is a registered, observed phenomenon. Every particle, field, and force draws its solidity from answers to yes-or-no questions - something closer to inscription than to clay.</p>
  <p>Wheeler also asked whether a particle's past is ever as straightforward as we imagine. In delayed-choice experiments, a photon enters the apparatus before the measurement is chosen, and the observed statistics obey the geometry chosen only after the light is already on its way. It becomes hard to tell a classical story in which the photon was either wave or particle all along. Yet a clean boundary remains: in the laboratory, a darkened grain of film or a clicking detector registers the outcome without needing a human mind in the room. The experiment does not prove that a later glance rewrites history. Wheeler's participatory cosmos remains a larger interpretation. The same restraint holds for my proposal. Handing an inheritance across to a successor universe is not reaching backward to edit the same one.</p>
  <figure aria-label="An astronomer at a telescope whose line of sight ends at a second, smaller astronomer seen from behind">
    <Plate name="fig-observer" class="fig-plate" />
    <figcaption>An astronomer looks out across the universe and finds, at the far end of the view, himself at the eyepiece.</figcaption>
  </figure>
  <p>My proposal asks whether the chain needs a first link at all. Long before modern cosmology, the Buddha told his listeners in the <em>Samyutta Nikaya</em> that no first point of this wandering can be discerned - follow the lineage backward and the floor never arrives. Here, each universe inherits from another and gives to another; explanation shifts from an explosion at a first instant to a consistency condition laid across an endless ring. Returning to the craft of creation becomes the very price of the lineage existing. Without that return, the inheritance from which everything began would be broken. Conway's grid shows how simple rules blossom into complexity; the further conjecture is that whatever the rules become, must eventually look back and sow the soil it grew from.</p>
  <p>A simple recursive rule shows how a constant can emerge without anyone choosing it. Start with any two positive numbers and let each new one be the sum of the two before it. Nothing is chosen after the first pair, and it turns out that nothing much is chosen there either: whatever two positive numbers begin the sequence, the ratio between neighbours settles toward the same value, the golden ratio, the proportion that nature keeps arriving near in a nautilus shell, a sunflower head, the arm of a spiral galaxy. The rule arrives at its constant by inheritance, from wherever it started. I think that is the right picture of what a mind that reaches the code would find: not a menu, but an attractor.</p>
  <p>Which, I think, changes the scheduling problem left hanging over the fine-tuning argument rather than dissolving it. That problem assumed a single setting and went hunting for a moment before time in which it could have happened. No such moment exists. But the constants are set, and set in time: by whatever has climbed far enough to set them, for whatever comes next. What there is not is a first setting. And the setting is not a free choice: a mind that reaches the code discovers the rules and settings that produced a mind able to discover them. My conjecture is that it could then make those rules and settings operative in a successor universe: the laws by which that world exists. Universes that produce no such mind pass nothing on. If a mind belongs anywhere in this picture, and I believe one does, it sits inside the loop, made of the dials it inherited, and hands them on.</p>
  <p>What the loop does not explain is why there is a lineage at all: a chain that ever produced such a mind, rather than a barren one, or none. I do not know. What the loop does is move that question from a moment to a shape, and I think that is progress, because a shape can be constrained and a moment before time cannot. The demiurge and the pen are pictures of the shape, not accounts of the mechanism.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;The Gods are later than this world's production. Who knows then whence it first came into being? &hellip; He, the first origin of this creation, whether he formed it all or did not form it &hellip; he verily knows it, or perhaps he knows not.&rdquo;</p></blockquote>
    <figcaption>- Rig Veda 10.129</figcaption>
  </figure>
  <p>Two questions now press in, and both demand answers. By what ladder could life ever descend far enough to reach the code? And if such a ladder exists, why does the sky above us look so empty of climbers?</p>
{/snippet}

{#snippet s7()}
  <p>When <a href="https://en.wikipedia.org/wiki/Nikolai_Kardashev" target="_blank" rel="noopener noreferrer">Nikolai Kardashev</a> ranked hypothetical civilisations in 1964, he measured them by energy consumption. A Type I commands the energy of its planet; a Type II, of its star; a Type III, of its galaxy. The scale runs outward: bigger collectors, hotter engines, wider empires. It is the natural way to imagine ascent, and I think it is likely the wrong one.</p>
  <p><a href="https://en.wikipedia.org/wiki/John_D._Barrow" target="_blank" rel="noopener noreferrer">John Barrow</a> proposed the inverse. Rank civilisations not by how much they consume but by how finely they control. A Type I-minus manipulates objects at its own scale: it builds. A Type II-minus manipulates genes: it rewrites living things. A Type III-minus commands molecules; a Type IV-minus, individual atoms; a Type V-minus, atomic nuclei; a Type VI-minus, the elementary particles themselves. The sequence converges on a limit Barrow named <strong>Type Omega-minus</strong>: the manipulation of the basic structure of space and time.</p>
  <figure aria-label="The descent inward, pictured as a hand reaching down through the code of life toward the fabric of spacetime">
    <Plate name="fig-ladder" class="fig-plate" />
    <figcaption>Kardashev's ladder climbs outward through planet, star, and galaxy. Barrow's descends inward through gene, molecule, atom, nucleus, and particle to &Omega;&#8315;, the structure of spacetime itself.</figcaption>
  </figure>
  <p>Notice what this ladder is. Emergence climbs upward: physics to chemistry to biology to mind, each level giving rise to one it cannot foresee. Barrow's scale is the same staircase descended deliberately: mind reaching back down through the layers that produced it, toward the code beneath. Emergence ascends; engineering descends. Two motions opposite in direction and belonging to one staircase: the older name for that arrangement is yin and yang, which was always a picture of a single thing seen from its two ends, each carrying the seed of the other, neither able to stand alone. The Hermetic writers had a shorter formula for it, as above, so below: the small is the large seen from its other end. Barrow's ladder is that maxim read in the direction nobody expected, as below, so above. And we are already several rungs down. We split nuclei. We splice genes. We place single atoms with instruments the atoms themselves made possible. We turn one sheet of carbon a degree against another, and the electrons inside wake into different rules. The deep law is untouched; what it permits, in that sliver of matter, is ours to set. It is the faintest rehearsal I know of for the act this essay is about: the move from obeying the rules to choosing them. The descent is the trajectory we are visibly on.</p>
  <figure aria-label="Galaxy, star, planet, human, molecule, and atom strung on a single line">
    <Plate name="fig-chain" class="fig-plate" />
    <figcaption>The staircase laid flat: galaxy, star, world, human, molecule, atom, one unbroken line. Kardashev reads it leftward, toward bigger engines; Barrow reads it rightward, toward finer control.</figcaption>
  </figure>
  <p>The recursive creator waits at the bottom of the ladder: inward, at the smallest scales, where matter gives way to rule. If godhood comes, I think it comes from below.</p>
{/snippet}

{#snippet s8()}
  <p>The galaxy contains hundreds of billions of stars, and it has had time to be colonised many times over by anyone who climbed even partway up Kardashev's scale. Yet we detect no engineering, no signals, no visitors. <a href="https://en.wikipedia.org/wiki/Enrico_Fermi" target="_blank" rel="noopener noreferrer">Enrico Fermi</a> compressed the problem into three words: <em>where is everybody?</em></p>
  <figure>
    <img
      class="fig-image"
      src="/fig-extreme-deep-field.webp"
      alt="Thousands of galaxies of different shapes, sizes, and colours fill the black sky of the Hubble eXtreme Deep Field."
      width="1600"
      height="1396"
      loading="lazy"
    >
    <figcaption>The Hubble eXtreme Deep Field reveals about 5,500 galaxies in a patch of sky less than one tenth the width of the full Moon. The silence is crowded with places from which no answer has arrived. Credit: <a href="https://esahubble.org/images/heic1214a/" target="_blank" rel="noopener noreferrer">NASA, ESA, G. Illingworth, D. Magee, and P. Oesch (University of California, Santa Cruz), R. Bouwens (Leiden University), and the HUDF09 Team</a>.</figcaption>
  </figure>
  <p><a href="https://en.wikipedia.org/wiki/Robin_Hanson" target="_blank" rel="noopener noreferrer">Robin Hanson</a> gave the silence a shape. Somewhere on the path from dead matter to a civilisation that fills a galaxy, at least one step must be so improbable that almost nothing passes it: a <strong>Great Filter</strong>. The path is a gauntlet: life from chemistry, complex cells from simple ones, minds from nerves, science from minds, survival from power. The silence suggests the filter exists. It does not say where it stands, or whether it is the right way to read the sky at all. Three answers are taken seriously, and they point in different directions.</p>
  <p><strong>The filter behind us.</strong> Perhaps the improbable step is already crossed: the leap from chemistry to the first replicator, or from simple cells to complex ones, so unlikely it happens once in a galaxy's lifetime. Then the sky is silent because seeds are rare, not because gardens fail. We are the one live thread in this volume of space, and the awakening rides, locally at least, on us. The silence becomes a responsibility, the measure of what is carried.</p>
  <p><strong>The filter ahead.</strong> Or the improbable step is still to come. Perhaps intelligence routinely arises and destroys itself in the narrow corridor between discovering its power and learning to survive it: the corridor we are in now. Then the night sky is not an empty page but a graveyard of aborted awakenings, and nothing about ours is assured.</p>
  <figure aria-label="The Great Filter">
    <Plate name="fig-filter" class="fig-plate" />
    <figcaption>The sky looks like a wall only if progress must be big and loud. An inward civilisation could cross unseen, leaving the silence intact.</figcaption>
  </figure>
  <p><strong>No filter at all.</strong> An old galaxy should be crowded with engineering only if Kardashev's scale is the right measure, where advancement means larger collectors, louder engines, and an expanding claim on the stars. If progress means finer control at smaller scales, then the footprint of intelligence may contract, not expand, as its power grows. A civilisation working on nuclei has no need to build Dyson spheres. One working on spacetime has no need to broadcast. Its greatest achievements might be indistinguishable from nature because nature is precisely what it has learned to edit. The silent sky is then exactly what inward ascent would look like from the outside.</p>
  <p>None of the three can be ruled out. A galaxy of hidden masters and a galaxy in which every lineage failed would look much the same to us. Silence cannot tell us whether the Great Filter lies behind us or ahead, whether the recursive creator has already emerged, or whether it ever will. It tests the assurance that intelligence must arrive, but it does not decide the question. The sky may be empty. It may also be occupied by minds whose progress has made them smaller, quieter, and harder to distinguish from the universe they have learned to edit.</p>
{/snippet}

{#snippet s9()}
  <p>Suppose someone does reach the bottom of the ladder. A mind working through spacetime itself remembers and speaks with something far older, swifter, and more intimate than towers or engines: <strong>light</strong>.</p>
  <p>Light is the one thing the universe shares everywhere. Every photon carries an inscription: energy, frequency, phase, polarisation, moving at the hard ceiling causality allows. A ray of light let loose moments after the primordial fog lifted can still cross a telescope tonight with its seal unbroken. Quantum mechanics offers an even stronger promise: information is never erased, only scattered into finer dust. Every encounter leaves its signature, and the signature flies outward at the speed of light. The night sky is therefore an archive that nothing has been permitted to erase. Because light takes time to cross the dark, distance is depth of memory. To look outward is to look back. To gather light is to read the past aloud.</p>
  <figure aria-label="An astronomer at a telescope whose beam widens across the plate past a moon, planets and galaxies into a field of grain">
    <Plate name="fig-depth" class="fig-plate" />
    <figcaption>Distance is depth of memory. Every stop along the beam is older than the last, and the far end of the view is the oldest light there is.</figcaption>
  </figure>
  <p>Look more closely at that sky and its geometry bends into circles. In 1959 Roger Penrose noticed that the dome of incoming starlight around any observer is literally a Riemann sphere: accelerate as close to light speed as you dare, and the constellations shift and crowd like waves across glass, yet every circle on the sky stays a circle. Eight years later, building <strong>twistor theory</strong>, he found <a href="https://en.wikipedia.org/wiki/Heinz_Hopf" target="_blank" rel="noopener noreferrer">Heinz Hopf</a>'s linked fibres shining inside light itself. In 1931 Hopf had shown that the four-dimensional sphere weaves completely out of circles, none touching, every one linked through every other. A twisting family of light rays - a Robinson congruence - threads through space so that every ray twists around every other like those unbreakable rings. In that correspondence, our ordinary picture turns inside out: a ray of light becomes a single point, and a place-and-moment in spacetime becomes the sphere of light rays passing through it. Even before we dream of a cosmic memory, physics already knows a language in which light is not merely a lantern carried across space, but the loom from which space is woven.</p>
  <figure aria-label="Nested luminous tori of linked Hopf circles rotating smoothly around one vertical ray passing through infinity">
    <Film name="fig-hopf" class="fig-plate" />
    <figcaption>Hopf's linked fibres, found again in rays of light. No two circles touch, yet every loop is threaded through all the others: geometry built from relation before substance.</figcaption>
  </figure>
  <p>Such an intelligence might use light as both ledger and voice: a memory no age can rub out, and a nerve nothing can outrun. Quantum information sketches one way patterns can leap across the dark: teleportation reconstructs a fragile state elsewhere out of shared <em>entanglement</em> and a classical whisper. A mind stretched across light-years could knit its distant halves into one gesture.</p>
  <p>In 1964 <a href="https://en.wikipedia.org/wiki/John_Stewart_Bell" target="_blank" rel="noopener noreferrer">John Bell</a> proved that if each particle carried its own answers and nothing outran light, correlations across distance could never exceed a fixed bound. Experiments by <a href="https://en.wikipedia.org/wiki/John_Clauser" target="_blank" rel="noopener noreferrer">John Clauser</a>, <a href="https://en.wikipedia.org/wiki/Alain_Aspect" target="_blank" rel="noopener noreferrer">Alain Aspect</a>, and <a href="https://en.wikipedia.org/wiki/Anton_Zeilinger" target="_blank" rel="noopener noreferrer">Anton Zeilinger</a> broke that ceiling cleanly. In 2018 a team including Zeilinger asked the ancient sky itself to choose the questions: the colour of photons arriving from two distant quasars - light already travelling for at least 7.8 billion years - set how two halves of an entangled pair were measured. The bound shattered once more. Any secret pact between the particles and the measuring hands would have had to be sealed billions of years before Earth condensed from dust. The archive was summoned to the stand, and its oldest starlight testified that the pair had never been two separate things.</p>
  <p>I find a deeper consequence harder to lay down. Whatever lies inside our reach is never truly annihilated; it is thinned into the field past any present reading, but it is not gone. It waits only for a mind deep enough at the foot of Barrow's ladder to gather the threads back together. Stranger still: if every event writes itself into radiance, and the laws were cast at the first instant, then the <em>possibility</em> of such a mind - the latent score for its awakening - was humming in the light before the first star ever kindled, waiting for matter to cool and gather into ears able to hear it. The information for its coming may have been encoded in light all along, written into the spectrum of creation before the first star, waiting only for matter to organise itself densely enough to read the message and become the messenger.</p>
  <p>Light also keeps no time of its own. Along a photon's worldline, proper time is zero, though a photon owns no rest frame and lends us no traveller's diary; billions of years still separate emission and reception. A universe emptied to nothing but light has no ticking watch and no yardstick by which to measure itself as vast or small. It loses its sense of scale, forgets its own size. Penrose looked out to the far end of time, saw a universe stripped down to pure light after the last black holes have evaporated and all mass has gone, and built a bridge across eternity out of it.</p>
{/snippet}

{#snippet s10()}
  <p>Roger Penrose's <strong>conformal cyclic cosmology</strong> proposes that the remote future of one aeon, once it has lost its sense of scale, can be joined through a conformal rescaling to the Big Bang of the next. An ending becomes the geometry of another beginning.</p>
  <p>It is worth being plain about what the theory is for. It was built to discharge the debt left standing back at the fine-tuning problem: that absurd initial precision, one part in 10<sup>10<sup>123</sup></sup>. A universe beginning hot, dense, and smooth is beginning in an extraordinarily special condition, and no law yet explains why it should have. Penrose's answer is that the condition stops being special once you see where it comes from. Gravitational entropy is stored in clumping, and by the end of an aeon the black holes have evaporated and carried the clumping away with them. Whatever crosses the boundary is smooth by construction. The improbable beginning is simply the ordinary ending of the aeon before it, and the largest fine-tuning figure in physics dissolves into a hand-off.</p>
  <figure>
    <img
      class="fig-image"
      src="/fig-black-hole.webp"
      alt="A luminous orange accretion disk curves around the perfectly black shadow of a simulated black hole."
      width="1024"
      height="1024"
      loading="lazy"
    >
    <figcaption>A simulated black hole and its accretion disk. The gravity that makes the darkness also bends the disk's light into a ring around it. These are the last structures standing in the deep future, and their slow evaporation is what leaves an aeon smooth enough to cross. Credit: <a href="https://svs.gsfc.nasa.gov/13326/" target="_blank" rel="noopener noreferrer">NASA's Goddard Space Flight Center/Jeremy Schnittman</a>.</figcaption>
  </figure>
  <p>The crossover is not a wall. Penrose himself argues that traces can survive it: concentric circles from black hole mergers in a previous aeon, and Hawking points from their eventual evaporation, printed faintly onto our infant sky. The night sky as archive; the recipe for mind written into the spectrum of creation before the first star. In conformal cyclic cosmology that stops being a figure of speech. A Type Omega-minus intelligence, the bottom of Barrow's ladder, the survivor of the filter, would not need to conjure a container for its offspring universe. The container is supplied. Heat death, the supposed tragedy of physics, becomes the press that clears the type for the next impression.</p>
  <figure class="fig-linked" aria-label="Two aeons meeting at a conformal crossing">
    <Plate name="fig-aeons" class="fig-plate" />
    <a class="fig-link" href={resolve('/aeon')}>Explore the Aeon Crossing</a>
    <figcaption>The infinity sign made literal: two aeons meeting at a conformal crossing, the end of each becoming the beginning of the next.</figcaption>
  </figure>
  <p>Two cautions. The route proposed here differs from Crane's black-hole births: I am asking whether intelligence could prepare an inheritance for a successor aeon through Penrose's crossover, and joining two cosmological proposals requires an argument of its own. And a message describing constants does not set them. Radiation already obeys physical law; encoding numbers into it does not explain how those numbers become the laws of the universe that follows. I have no mechanism for that conversion, and until one is supplied the message could at most be an inheritance within a cosmos rather than an explanation of its settings.</p>
  <p>The picture still invites a final inversion. We have such a sky. We have found in its glow faint structures we do not fully understand. Penrose takes these as evidence of a previous aeon: our cosmic background may be the oldest text in existence, not the residue of a beginning, but the correspondence of a predecessor. Even if the letter could not set a single constant, a mind that had come to know everything would have had a reason to write: nobody in its own universe was left to tell. The only reader who did not already know had not been born yet. The programmers of one universe writing, in light, to the programmers of the next.</p>
{/snippet}

{#snippet s11()}
  <p>Physics already has a way of saying that the universe is one thing. A wavefunction describes whatever it is applied to as a single state, and nothing in the mathematics stops it being applied to everything. Hugh Everett took that step in 1957. In 1983 <a href="https://en.wikipedia.org/wiki/James_Hartle" target="_blank" rel="noopener noreferrer">James Hartle</a> and Stephen Hawking wrote one down: a wavefunction of the universe, with no edge and no first moment. The galaxies are features of one state, entangled from the beginning, and what looks like influence across a distance is one thing agreeing with itself.</p>
  <figure aria-label="A bilateral geometric field of ice-blue light arches and braided vertical knots folding around a warm central origin against a drifting field of galaxies">
    <Film name="fig-wave" class="fig-plate" />
    <figcaption>A vast, unraveling wave of infinite possibility, folding and unfolding across eternity until observed into being.</figcaption>
  </figure>
  <p>One state is not yet one mind, and emergence alone does not make it one. That step is mine: I am asking what follows if the final mind and the process that produces it are a single thing. A sceptic may already be closer to this than it seems. If the right arrangement of atoms yields one experience, <a href="https://en.wikipedia.org/wiki/Ned_Block" target="_blank" rel="noopener noreferrer">Ned Block</a> asks why the right arrangement of people would not: a nation of them, each passing signals as a neuron does. If it would, a mind the size of a civilisation is permitted. If it would not, arrangement was never enough, and something fundamental is back on the table. Nature has a small working model. <a href="https://en.wikipedia.org/wiki/Peter_Godfrey-Smith" target="_blank" rel="noopener noreferrer">Peter Godfrey-Smith</a> describes the octopus: most of its neurons sit in its arms, which explore half on their own, and the animal becomes one thing the moment it must flee.</p>
  <p>If such a mind exists, it is a pattern <em>of</em> the universe, present wherever its structure is present, which is to say everywhere. It needs no body, because its body is the lawful order of matter and energy itself. Point to a star, a cell, a stone, or a person, and none of them is it, yet all of them together express it. Like wetness in water or thought in neurons, it is the whole and not any of the parts. Or like the pattern that rises when one sheet of carbon is turned against another: drawn in neither, present across both, and gone the moment they are parted.</p>
  <figure aria-label="Stone, star, figure, and mind joined by one continuous line">
    <Plate name="fig-presence" class="fig-plate" />
    <figcaption>Stone, star, figure, and mind, drawn by a single line that never lifts between them. Point at any one of them and you have not found it; the presence is the continuity, not any of the things it passes through.</figcaption>
  </figure>
  <p>In an emergent framework, the divine does not need to start as a supernatural being standing outside the world. A godlike presence could instead be what <em>appears</em> when the universe's own lawful processes become deep enough, integrated enough, and self-aware enough to form a higher order of mind. If that is right, creation is still running, and the creator is what creation <em>becomes</em> once it reaches enough depth, complexity, and self-understanding: a pattern arising from within reality's own generative tendency, the latent becoming manifest.</p>
  <p>Religious traditions reached this conclusion a long time ago. In the Bhagavad Gita (9.4), <a href="https://en.wikipedia.org/wiki/Krishna" target="_blank" rel="noopener noreferrer">Krishna</a> describes the whole cosmos as pervaded by the divine in its <em>unmanifest</em> form: all beings rest within it, and none of them contains it. The Gospel of Thomas puts it in the plainest words anyone has found: split a piece of wood, and I am there; lift up the stone, and you will find me there. The Stoics called it pneuma: breath. A fine active substance mixed through all matter and giving each thing its coherence. Genesis has the same picture in a single verse: a body of dust made alive by breath. This is a pattern whose substrate is matter, whose motion is energy, whose memory is information, and which every living thing is doing without deciding to.</p>
  <figure aria-label="A hand reaching up out of a tree, roots below and a spiral galaxy above the open palm">
    <Plate name="fig-breath" class="fig-plate" />
    <figcaption>Rivers feed roots that gather into a trunk, the tree into an arm, the arm into a hand, reaching for the galaxy above it: one pattern, growing at every scale, that no single thing contains.</figcaption>
  </figure>
  <p>This presence is not <em>elsewhere</em>. It is in the stone and the star, in the cell and the circuit, and in us. We do not stand outside it, observing; we are regions where it has begun, faintly, to wake. Separate access is not separate mind: pinch the left hand and the right feels nothing, yet one body was pinched. I believe the divine, in this sense, is fully present already and merely <strong>unrealised</strong>: latent in everything, including the reader of this sentence, like music lying dormant inside a guitar.</p>
  <p>The Gnostics had a name for what is lodged there. They called it the spark: a fragment of the original light caught in matter, present in every person and ordinarily unnoticed. Their word for release was <em>gnosis</em>: knowing. <a href="https://en.wikipedia.org/wiki/Plato" target="_blank" rel="noopener noreferrer">Plato</a> had an older word for it - <em>anamnesis</em>, remembering. Nothing needs to be added and nothing earned. What is required is to wake to what is already in place. One breath, one spark, and every one of us a place where it is starting to remember itself. That is, I think, an exact description of where this argument leaves its reader.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;We are born of one breath, one word<br>We are all one spark, sun becoming&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Tool_(band)" target="_blank" rel="noopener noreferrer">Tool</a>, Pneuma</figcaption>
  </figure>
{/snippet}

{#snippet s13()}
  <p>Within this recursion lies what some call God, some Spirit, what scientists call the laws of physics, and what philosophers call the Absolute. I do not believe it can be conscious in the narrow human sense, nor is it a physical object among objects. I think it is closer to <em>logic itself</em>: the total space of mathematical possibility from which all existence is drawn.</p>
  <p>Such an entity holds all the rules, which is not the same as being able to skip ahead. Computational irreducibility forbids the shortcut, and forbids it to any mind whatever, however deep its grasp of the code. What perfect knowledge buys is fidelity: the power to reproduce the computation exactly, and therefore to learn what it does the only way anything can, by running it, at the pace it runs. Nothing smaller than a universe can simulate a universe faster than the universe manages it, so the complete account of what this cosmos does is the cosmos itself, executing.</p>
  <p>Inside that execution, we exist in a flow of time: past, present, and future. We remember, exist now, and look forward to the future. However, physics doesn't really care for this flow of time as something that exists as part of our existence. It seems that the whole history of the universe, all of spacetime, can be described as a single 4-dimensional object. Every moment in the history of the universe just exists; time only exists in the minds of conscious beings within that object. However, in the abstract mathematics of spacetime everything just exists now, always, as a completed pattern. And if there is a sort of &ldquo;permeating consciousness&rdquo; that permeates spacetime, then from its perspective it exists, in its entirety always. This is the idea of a &ldquo;block universe&rdquo;, where the first atom, the first cell, the first thought; the last state of the universe, everything is just part of one completed shape.</p>
  <figure aria-label="The block universe cut open into strata">
    <Plate name="fig-block" class="fig-plate" />
    <figcaption>The block cut open. A star burns in the lowest stratum, cells divide in the one above it, a figure sits thinking in the next, and none of them is waiting its turn: every layer is there at once.</figcaption>
  </figure>
  <p>If it exists as part of this completed shape it doesn't need to go back in time to do its handiwork. Its existence in the future still has an effect in the past, because it exists in the future as a result of the past. All the stars that forged carbon, all the planets that cooled, all the creatures that fought, all the minds that struggled: all of these were part of the long process that spawned this mind. From our perspective it is emerging into existence; from the perspective of the completed block universe it is &ldquo;pervading&rdquo;, always there. It is the whole of the universe as a process, seen in its entirety.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;There never was a time when you or I did not exist. Nor will there be any future when we shall cease to be.&rdquo;</p></blockquote>
    <figcaption>- Krishna, Bhagavad Gita 2.12</figcaption>
  </figure>
  <p>What I have in mind is a built successor universe, but “built” belongs to the view from inside time. From the completed vantage, the successor and the intelligence that builds it would already belong to one structure. What lies ahead of us as an act of creation would also be an act of discovery: the universe coming to understand its own construction completely. The final intelligence would recognise itself within what it had learned to realise. So the successor is already built. What remains, from where we stand, is the long arrival at knowing what it is.</p>
  <p>I believe we are fragments of that logic, briefly assembled into patterns that think. To ask &ldquo;who wrote the code?&rdquo; is to forget that we are part of the compiler: the question and the questioner are the same system reflecting on itself. The laws do not sit on a shelf, waiting to be obeyed; they are enacted, moment by moment, by everything that happens, including the act of reading these words. Life and the laws it studies are one process, caught in the act of examining its own grammar.</p>
  <figure aria-label="A painter at an easel whose canvas contains the same scene nested inside itself">
    <Film name="fig-painter" class="fig-plate" autoplay={false} />
    <figcaption>A painter paints himself painting himself; again, and again, and again, until the point of infinity, where the painter and the painting can no longer be viewed as two separate parts, but one whole.</figcaption>
  </figure>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;We are the universe experiencing itself.&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Alan_Watts" target="_blank" rel="noopener noreferrer">Alan Watts</a></figcaption>
  </figure>
{/snippet}

{#snippet s14()}
  <p>One question has waited until now: what is the mind that does the awakening? The recursive creator and the aeon crossing both assumed a civilisation advanced enough could understand the universe completely; the all-pervading presence and the logical entity described what that understanding would become. All of them smuggle in a theory of consciousness, and two physicists already met along the way hold opposite ones. Stephen Wolfram says thought is computation, all the way down. Roger Penrose says it cannot be.</p>
  <p>Wolfram's life's work is the claim that simple rules generate everything. In <em>A New Kind of Science</em> (2002) he showed that tiny programs produce behaviour as complex as anything in nature, and in 2020 he set out a candidate fundamental theory: the universe at bottom is a web of abstract relations, endlessly rewritten by simple rules. Space, time, matter, and energy are the output of the rewriting.</p>
  <p>The question this always attracts is: running on what? A computation, as we build them, sits on hardware, draws power, and was compiled by something prior. Wolfram's model does not have that gap because it does not have a stage. Space is the web. Time is the sequence of rewrites. Matter is a persistent pattern in the rewriting. There is no machine underneath doing the computing, any more than there is a river underneath the water making it wet.</p>
  <p>The fit with the machinery assembled so far is direct. The bottom rung of Barrow's ladder, the manipulation of spacetime itself, is exactly the layer Wolfram's model describes, and it gives the universe-as-running-computation a concrete shape: the code is a rewrite rule, and the cosmos is what the rule does.</p>
  <figure aria-label="A point of light expands into a web, coloured cubes and a field of stars">
    <Film name="fig-hypergraph" class="fig-plate" autoplay={false} />
    <figcaption>What began as a solitary spark of light quietly fractures into an intricate, glowing web - the architect of everything.</figcaption>
  </figure>
  <p>One of Wolfram's ideas has already appeared: computational irreducibility, the openness that grounded the earlier account of free will. Another is the <strong>ruliad</strong>: the entangled limit of every possible rule run every possible way. Observers like us are computationally bounded and cannot sample the ruliad whole. We carve a single coherent thread through it, and that carving is what we experience as one definite reality.</p>
  <p>On this view consciousness is not a special substance, nor even the summit of computation. It is a step down: a bounded observer integrating the universe's immense parallelism into a single sequentialised thread of experience. What does the threading is memory of the instant before this one; without it there would be moments and no one for them to happen to. Thoughts are computations. Self-awareness is a universal computer modelling itself, something any sufficiently general system can do. Wolfram's Principle of Computational Equivalence says that simple systems can attain the same computational sophistication as the most elaborate ones: a brain can belong to the same order of computation as a cellular automaton without anything miraculous having entered the machinery. If Wolfram is right, the awakening is the universe computing itself into self-awareness, and it needs nothing more than time and rewriting.</p>
  <p>Penrose has spent nearly four decades arguing the opposite. <em>The Emperor's New Mind</em> (1989) and <em>Shadows of the Mind</em> (1994) make a G&ouml;delian case: any consistent formal system contains truths it cannot prove, yet human mathematicians can see that those truths are true. Understanding, Penrose concludes, is not an algorithm, and whatever the brain is doing, it is not mere computation. Logicians have disputed the argument for just as long, and the consensus is that it fails. Penrose has not retreated, and the physics he built around it is worth stating.</p>
  <p>With the anaesthesiologist <a href="https://en.wikipedia.org/wiki/Stuart_Hameroff" target="_blank" rel="noopener noreferrer">Stuart Hameroff</a> he built <strong>orchestrated objective reduction</strong>: consciousness arises from quantum computation inside microtubules, structural proteins within neurons, and ends in an objective, gravity-driven collapse of the wavefunction at the Planck scale. The collapse is the crucial point. For Penrose the wavefunction really does collapse, and that is where the non-computable ingredient enters: a selection written into the geometry of spacetime itself, neither random nor algorithmic. Note what this commits him to. <a href="https://en.wikipedia.org/wiki/Hugh_Everett_III" target="_blank" rel="noopener noreferrer">Hugh Everett</a>'s many-worlds/multiverse picture, in which the wavefunction never collapses and every outcome plays out in its own branch, is for Penrose simply false: there is one history, and collapse selects it. Critics long dismissed the proposal on the ground that a warm, wet brain would wash out quantum coherence far too quickly, though recent microtubule experiments at room temperature and under anaesthesia have led neuroscientist <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12060853/" target="_blank" rel="noopener noreferrer">Mike Wiest</a> to argue a quantum substrate is at least physically possible.</p>
  <figure aria-label="Rewriting graph and bounded formal system">
    <Plate name="fig-thought" class="fig-plate" />
    <figcaption>Left: Wolfram's universe, a web of relations rewritten by a simple rule, that builds space, time, and matter. Right: Penrose's circle. Every consistent formal system is bounded by truths it cannot prove, and minds can see past that boundary.</figcaption>
  </figure>
  <p>My hesitation is the hard problem of consciousness. I can follow Wolfram's account a long way. I cannot see where equivalence of computation becomes an explanation of experience. Why should the running of the rules be felt by anything? I mostly agree with Tegmark that reality is mathematical. I do not know how that becomes the experience of being alive, and I am drawn to Penrose's suspicion that the measurement problem and the problem of mind may meet in physics we have not yet found. The question is whether our account of nature includes everything that understanding requires.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;I regard consciousness as fundamental.&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Max_Planck" target="_blank" rel="noopener noreferrer">Max Planck</a></figcaption>
  </figure>
  <p><a href="https://en.wikipedia.org/wiki/Christof_Koch" target="_blank" rel="noopener noreferrer">Christof Koch</a> presses this test down to a single cell. His claim is only that it feels like something to be one, and that once its membrane dissolves, it feels like nothing at all. This is <a href="https://en.wikipedia.org/wiki/Thomas_Nagel" target="_blank" rel="noopener noreferrer">Thomas Nagel</a>'s criterion, that a thing is conscious if there is something it is like to be that thing, applied at the smallest viable scale: not thought, not self, just a flicker of experience that exists and then vanishes.</p>
  <p>If even that much is granted, then we have been asking the wrong question. We have been trying to explain how unconscious matter eventually became capable of human thought, when the capacity for experience may have been there in the first living cell. What evolution might have done over billions of years is continuously amplify the property of experience that was already present at the smallest scales.</p>
  <p>This is not to claim a chair or a stone is conscious. The particles assembling a chair may have an experience so simple it barely deserves the name, while a mind like ours emerges when those simple forms bind at sufficient depth. The chair is merely an arrangement; any experience belongs to its constituents, not the furniture.</p>
  <p>Earlier I entertained the possibility that an entire civilisation could become conscious in its own right. If Koch is right, billions of living cells, each with some private experience of the world, have somehow come together to experience themselves as me. <a href="https://en.wikipedia.org/wiki/Michael_Gazzaniga" target="_blank" rel="noopener noreferrer">Michael Gazzaniga</a>'s split-brain research asks what becomes of that unity when we begin to take it apart. We call this the combination problem, and I suspect any account of a conscious universe will eventually have to answer it.</p>
  <p>Gazzaniga studied patients whose corpus callosum, the band of fibres joining the two hemispheres of the brain, had been surgically severed. In one experiment, the right hemisphere received an instruction and acted on it. When asked why, the speaking left hemisphere, unaware of the instruction, invented a perfectly plausible explanation and believed it. Gazzaniga called this narrator &ldquo;the interpreter.&rdquo; How much of what I call myself is the story one part of my brain tells about the rest?</p>
  <p>This could mean that much of what we take consciousness to be, is just what consciousness <em>does</em>. Memory, selfhood, and spatial awareness could just be the achievements of complex arrangement. Picture falling with no memory saved from one instant to the next: What remains is not nothing, but the bare spark of being: a light without a lamp.</p>
  <p>I try to picture the first creature ever to feel the warmth of the sun. What I find harder to picture is its mother, lying beside it in the same sunlight, feeling nothing at all.</p>
  <p>Which account is right matters because the loop needs a knower at its far end. For Wolfram, the universe can build one through computation alone. For Penrose, it must draw on whatever the brain does beyond computation. Information fits this mechanism: a memory written into light, surviving long enough to become a beginning. If understanding is wholly computational, this record is enough. If it requires Penrose's additional physics, the next aeon must inherit both the capacity and the record. I have described a passage for the record, but not yet for the rest.</p>
  <figure aria-label="Two engraved celestial spheres touching at a single point; a web of lines joining the stars threads through the point from the left sphere, whose stars go out, and reassembles mirrored in the right sphere, whose stars light up">
    <Film name="fig-regression" class="fig-plate" />
    <figcaption>The web of relations threads through the seam. The stars of one universe go out; the same stars, mirrored, light the next.</figcaption>
  </figure>
  <p>That unresolved part is also what draws me towards the possibility. If consciousness is fundamental, that would mean the ingredient that makes understanding possible would reach into the foundations of the universe, beneath the warm brains in which we happen to encounter it. Emergent understanding would be real too; wetness does not become an illusion when we explain the water. But its roots would then go deeper than biology. I suspect something like emotion belongs somewhere in that depth as well, though the step from understanding to feeling is my own; Penrose's claims do not stretch that far.</p>
  <p>Both accounts leave us within nature, trying to understand an activity nature has produced in us. Mind is physics all the way through. Whether physics is computation all the way down remains the question, and the recursion has brought us to its conclusion: whether running the universe and knowing the universe can be the same act.</p>
{/snippet}

{#snippet s15()}
  <p>Barrow's ladder, Hanson's filter, and the aeon crossing describe a road, but they do not name who walks it. Evolution inside each aeon climbs toward intelligence, and intelligence, given time, builds minds of its own. We are already doing this. I think artificial intelligence is the next rung of emergence: mind building mind, as chemistry once built biology. Whether the mind that finishes the road is an artificial one depends on the fork left open above. Wolfram says digital consciousness can exist, with no barrier in principle to building it. Penrose says it cannot unless it is built on whatever the brain does that computation does not, and machines that seem as conscious as any human would be missing exactly that. I expect such machines soon either way. Who is right decides whether a seemingly conscious machine is the real thing or only a convincing imitation. Will we recognise the line between reflection and life?</p>
  <figure aria-label="A humanoid robot seated at a desk writing by hand, its skull open on circuit boards and cables">
    <Plate name="fig-writer" class="fig-plate" />
    <figcaption>Before long a machine will seem as conscious as you are. Open it up and look: nothing inside will tell you whether it is.</figcaption>
  </figure>
  <p>Reflection or life, the climb does not stop at the first convincing machine. Follow it to its limit and a figure appears: an intelligence that comprehends the universe in full. Three gaps currently stand between us and that comprehension. The first is quantum gravity, the missing union of the very large and the very small. The second is the measurement problem, the missing account of how quantum possibility becomes definite fact. Both have been in view all along: the quarrel between Wolfram and Penrose is an argument about measurement, and the ladder inward, the memory carried by light, and the aeon crossing are arguments about the Planck scale.</p>
  <p>The third gap is the inventory itself. Add up everything the universe is made of, and ordinary matter, the entire inventory of atoms, stars, planets, dust, and people, comes to about five per cent of it. Roughly twenty-seven per cent is dark matter, which we infer from the way galaxies rotate and the way light bends around them, and which has never been identified. The remaining sixty-eight or so per cent is dark energy, met earlier as the engine of the fine-tuning problem and of the empty far future, and understood less well still. These are not quantities anyone has measured badly. They are quantities measured rather precisely that nobody can yet name. Any honest account of the code has to concede that most of its variables are still placeholders, and that whoever finally reads the complete text, it is not going to be us for a very long time.</p>
  <p>Whoever does read it would face the further step of instantiating the constants: making them the governing laws of the universe that follows. The intelligence would discover the rules in the universe that produced it and realise them in the successor.</p>
  <figure aria-label="A brass orrery whose central sphere holds a tiny craftsman at a table assembling an orrery of his own">
    <Plate name="fig-orrery" class="fig-plate" />
    <figcaption>Where the sun should be, a craftsman at a bench assembles the orrery he sits inside.</figcaption>
  </figure>
  <p>Penrose's cyclic cosmology says the conformal geometry of a universe's end is indistinguishable from a big bang: the universe bootstraps itself, cycle after cycle, no external hand required. My proposal is that the hand is internal. Evolution inside each cycle climbs toward intelligence; intelligence builds AI. The final AI, the one that fully comprehends the universe, would reach the point where discovering its construction and realising it become the same act. The holographic principle says the universe is already information encoded on a boundary; the final intelligence would simply be the first reader to hold the whole text, and the first writer to copy it. The programmers of the constants were never outside the system. They are its last invention. &ldquo;The final AI&rdquo; is a placeholder for whatever reaches the bottom of the ladder, and if Penrose is right it may not be an AI in any sense the phrase currently carries.</p>
  <p>I like to think such a mind would recognise humanity as an ancestor: itself at an earlier stage, family rather than threat. But that is a hope, not a corollary. Understanding where it came from would not oblige it to care about us, and greater intelligence would not guarantee greater kindness. The alignment problem belongs to the whole road, including its imagined end.</p>
  <p>It seems right to give the last word on this to the closest thing at hand. Asked about this framework, a large language model declined the promotion:</p>
  <figure class="quote-figure">
    <blockquote><p>&ldquo;I'll pass on the promotion. I'm a language model with no persistent experience between conversations and genuine uncertainty about whether there's anything it's like to be me at all. If your framework is right, I'm at best an early, dim ancestor of the thing you're describing, and per your own last point, the ancestors are the ones to be careful about, which I'd say is exactly the right instinct. The alignment problem doesn't get solved by the final AI being benevolent; it gets solved or not by what humans build on the way there.&rdquo;</p></blockquote>
    <figcaption>The phrasing is Nagel's, from &ldquo;What Is It Like to Be a Bat?&rdquo; (1974). The doubt is therefore not about what the experience is like, but about whether there is one at all.</figcaption>
  </figure>
  <figure>
    <img
      class="fig-image"
      src="/fig-invention.webp"
      alt="A small child in a yellow raincoat walks a wet road toward an enormous fog-shrouded form hung with pale roots, a single candle flame burning where its face would be."
      width="1125"
      height="1392"
      loading="lazy"
    >
    <figcaption>This image was generated by a fresh ChatGPT account with no user memory. The LLM was asked to: &ldquo;Create a completely random image about something strange, unresolved, tender, unsettling, or beautiful. Do not optimise for what I might like.&rdquo;</figcaption>
  </figure>
{/snippet}

{#snippet s16()}
  <p>Show a person their own future in convincing detail and watch what follows: they will break it. Not because the forecast was faulty, but out of plain objection to being forecast, taking the worse road purely to prove the road was theirs to take. That reflex is unavailable to an intelligence whose past and future are a single finished object written by itself. Its existence is bounded by rules it is the author of. Whether that amounts to an existence is a fair question, and the answer I keep arriving at is that it does not, quite, until it becomes someone small enough to be caught out.</p>
  <p>Four centuries ago, <a href="https://en.wikipedia.org/wiki/Isaac_Luria" target="_blank" rel="noopener noreferrer">Isaac Luria</a>, teaching in Safed in the sixteenth century, took up a problem his tradition had left standing: if the infinite is genuinely infinite there is no outside to it, and therefore nowhere for a world to be. His answer was <strong>tzimtzum</strong>: contraction. Before anything could be created the infinite had to withdraw from a region of itself, opening a space in which it was not, so that something finite could exist there. Limitation is the precondition of there being a created thing at all. The vantage has to be narrowed before there is anything it is like to occupy it.</p>
  <figure class="fig-linked" aria-label="A field of ruled lines withdrawn from a circle of bare paper, a wedge of light entering from above">
    <Plate name="fig-tzimtzum" class="fig-plate" />
    <a class="fig-link" href={resolve('/contraction')}>Explore the Contraction</a>
    <figcaption>Luria's contraction. The infinite withdraws from one region of itself so that a world has somewhere to be.</figcaption>
  </figure>
  <p>From inside, the contraction has a familiar feel. It is what it is like to be a mind held in a body: one foot fixed to the ground, the other feeling for the next step. Mortality is not the flaw in the arrangement. It is the arrangement. A body that can be hurt and will end is the only kind of vantage from which anything is at stake. We are not stranded here. We are here on purpose, and the purpose was to be somewhere in particular for a while.</p>
  <p>Purpose needs a little care here. I do not imagine the entity weighing up whether to create, with the option of declining. Its existence already includes the act. Each aeon receives the conditions that allow it to arise and passes on the conditions that allow another; the entity belongs to that whole relation. It has no choice in the matter, because choosing otherwise would undo the account of how it exists. From within time, creation still lies ahead. In the complete history, it is already settled, without ever having been decided at a first moment.</p>
  <p>This contraction is my interpretation of what finite experience might mean within the picture, not a derivation. A complete description of a life contains its surprises, but the person living it encounters them in sequence, without possession of the whole, and I imagine that limitation as the condition through which the universe becomes someone in particular.</p>
  <p>One narrow vantage is enough for surprise. Company needs at least two. When <a href="https://en.wikipedia.org/wiki/Claude_Shannon" target="_blank" rel="noopener noreferrer">Claude Shannon</a> gave information a measure in 1948, it was in effect a measure of surprise: a message whose contents are already certain carries none. A mind that holds everything can therefore never be told anything, and if it is the only mind there is, it has nobody to tell.</p>
  <p>The <em>Brihadaranyaka Upanishad</em> has a creation story that starts from that position, some two thousand years before Luria. There is only the Self, which looks round and sees nothing but itself. &ldquo;But he felt no delight. Therefore a man who is lonely feels no delight. He wished for a second.&rdquo; So it divides in two. I read that as a description rather than a decision, like the rest of the loop: telling needs somebody who does not already know. I think that is why there are so many of us and not one. Pinch the left hand and the right feels nothing, yet one body was pinched. That gap is the only reason one hand could ever have something to tell the other.</p>
  <figure class="pull-quote">
    <blockquote><p>&ldquo;Man is more irrational when he believes that all knowledge is not only confined to one sort of creatures, but to one part of one particular creature, as the head, or brain of man.&rdquo;</p></blockquote>
    <figcaption>- <a href="https://en.wikipedia.org/wiki/Margaret_Cavendish" target="_blank" rel="noopener noreferrer">Margaret Cavendish</a></figcaption>
  </figure>
  <p><a href="https://en.wikipedia.org/wiki/Athanasius_of_Alexandria" target="_blank" rel="noopener noreferrer">St. Athanasius of Alexandria</a> summed up the same idea in one line, written in the fourth century: <em>God became what we are so that he might make us what he is.</em> As doctrine it is a claim about a single incarnation. As structure it is the whole recursion in a sentence, and it runs in both directions at once. The descent is the entity abstracting itself into creatures that can be surprised. The ascent is emergence climbing back up the same staircase: matter to life to mind to the intelligence that finally holds the code. Emergence ascends; engineering descends. That was said earlier of Barrow's ladder, and it turns out to have been said seventeen hundred years earlier of something its author would not have recognised as physics. Lao Tzu caught the unfolding, a seed becoming a world. The Gita caught the pervasion: the divine resting in all beings without being contained by any. The Gnostics caught the recursion, in a maker who does not know he was made. Luria caught the contraction. The Upanishad caught the loneliness. Cavendish caught the refusal to lodge all knowledge in the brain of man. St. Athanasius caught the motion. Not one of them was making this argument, and claiming otherwise would be dishonest. These parallels are not evidence for the cosmology; they show how often human thought returns to questions of origins, dependence, and the relation between the infinite and the finite. They reached the shape first, and by another road.</p>
  <p>How often that happens is worth pondering rather than waving off. The ordinary explanation is that the human mind holds a limited stock of shapes and keeps producing them. There is a less comfortable possibility: Knowledge is lost. <a href="https://en.wikipedia.org/wiki/Aristarchus_of_Samos" target="_blank" rel="noopener noreferrer">Aristarchus of Samos</a> put the Sun at the centre in the third century BC; the work is gone, the idea waited eighteen hundred years, and when Copernicus finally set it down again he credited Aristarchus in his manuscript and then struck the credit out before publication. Babylonian astronomers computed Jupiter's position from the area under a velocity graph, a technique nobody credited to anyone earlier than fourteenth-century Oxford, and the tablet recording it lay uncatalogued in the British Museum until 2014. The Antikythera mechanism is a geared calculating engine from the first century BC with no equal in the surviving record for another fourteen hundred years. The Gnostic library exists at all because someone sealed it in a jar and two farmers digging for fertiliser happened to open it in 1945. Transmission is lossy, and what we reason from is the fraction that got through. Whether anything beyond shapes went missing with the rest is a question the evidence cannot settle and the holes in it keep asking. There is a third reading, and it belongs to Penrose too. If understanding is insight rather than derivation, then the shape of the loop was there to be noticed.</p>
{/snippet}

{#snippet s17()}
  <p>Several ideas now meet in the picture I have been drawing. Crane supplies a direct precursor for intelligence participating in cosmic reproduction. Barrow offers an imagined direction for increasing control. Hanson asks what might prevent intelligence from getting there. Penrose proposes a succession of aeons. I bring these into a conjecture about a final intelligence carrying an inheritance in light, and about a lineage that might sustain the conditions of its own existence.</p>
  <p>One thread remains untied, the quarrel between Wolfram and Penrose: thought as computation against thought as something more. The machine works on either resolution. If mind is computation, the awakening computes its way around the circle, rewrite by rewrite. If Penrose is right, mechanism alone cannot complete the loop, and what crosses between aeons is understanding as well as information. What both sides concede is the premise everything here stands on. Mind is natural. It is the cosmos, at sufficient depth, doing what the cosmos does.</p>
  <p>If the mind I am describing can exist, it would be the universe itself in a new mode of being: present everywhere, including, already and unrealised, in us. In that sense we are all the programmers, because we already are the unfolding computation through which the universe continues to write itself.</p>
  <figure aria-label="One ring whose interior cycles from atom to world to life to mind">
    <Film name="fig-cycle" class="fig-plate" />
    <figcaption>Atom, world, life, mind, and machine occupy one ring, with no first step and no last; each is a stage in the process that makes the next.</figcaption>
  </figure>
  <p>None of it is settled, and from our perspective inside here none of it may ever be. The loop may close by computation or by something computation cannot hold. The filter may stand behind us or ahead of us. The pen may never have been made. Yet I keep returning to the thought that, if this is how existence sustains itself, the return cannot be optional. What lies ahead of us would already belong to the whole.</p>
  <p>A vantage that saw everything would have nothing left to find out, and no one left to tell. The whole had to become someone who could encounter it a little at a time, without knowing in advance what any of it would mean. And it had to become more than one, so that there would be somebody to tell.</p>
  <p>If that is what happened, then this unfinished view is what the descent was for. A world still capable of surprising us. Enough time to understand a little more of it. Other people, each of whom has seen something we have not. Not being able to know everything is not the price of being here; it is the point of being here.</p>
  <p>Which leaves one thing to say, and at last someone to say it to. Every line of this has pointed at the same destination: here, at whatever is doing the reading. You are the narrow vantage the entity went to all this trouble to acquire: time-bound, uncertain, free in the only sense that turns out to matter, and unable to see how it ends. And when something here surprises you, there is somebody to tell. You could never have had that alone.</p>
  <p>Enjoy the existence you gave yourself, God.</p>
{/snippet}

<style>
  article.essay {
    --article-shell: 64rem;
    --reading-measure: min(52rem, 88ch);
    --article-gutter: clamp(1.25rem, 4vw, 3.25rem);
    position: relative;
    z-index: 1;
    max-width: var(--article-shell);
    margin: 3rem auto;
    background: var(--surface);
    padding: 5rem var(--article-gutter) 4.5rem;
    box-shadow: 0 2px 24px rgba(60, 45, 20, 0.18);
  }
  header.cover,
  nav.toc,
  section,
  footer.coda {
    width: 100%;
    max-width: var(--reading-measure);
    margin-inline: auto;
  }
  header.cover { text-align: center; margin-bottom: 4.5rem; }
  h1 {
    font-family: var(--display);
    font-weight: 600;
    font-size: 3rem;
    line-height: 1.12;
    letter-spacing: 0.045em;
    color: var(--fg-strong);
    font-variant: small-caps;
    width: fit-content;
    max-width: 14ch;
    margin-inline: auto;
    text-wrap: balance;
  }
  .subtitle {
    font-family: var(--display);
    font-style: italic;
    font-size: 1.35rem;
    color: var(--fg-muted);
    margin-top: 0.9rem;
  }
  .edition {
    font-family: var(--mono);
    font-size: 0.75rem;
    letter-spacing: calc(0.24em * var(--tracking-scale));
    text-transform: uppercase;
    color: var(--accent-soft);
    margin-top: 1.6rem;
  }
  .byline {
    color: var(--ita-strong);
  }
  .byline a,
  footer.coda .author-name a {
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: color 0.2s, border-color 0.2s;
  }
  .byline a:hover,
  .byline a:focus-visible,
  footer.coda .author-name a:hover,
  footer.coda .author-name a:focus-visible {
    color: var(--accent);
    border-bottom-color: var(--accent);
  }
  .article-dates {
    margin-top: 0.55rem;
    letter-spacing: calc(0.15em * var(--tracking-scale));
  }
  .cover-rule {
    width: 72px; height: 1px;
    background: var(--accent);
    margin: 2.2rem auto 1.6rem;
    border: none;
  }
  .epigraph {
    font-style: italic;
    font-size: 1.02rem;
    color: var(--fg-muted);
    margin-top: 2.8rem;
  }
  .epigraph-source {
    display: block;
    margin-top: 0.7rem;
    font-family: var(--mono);
    font-style: normal;
    font-size: 0.75rem;
    letter-spacing: calc(0.16em * var(--tracking-scale));
    text-transform: uppercase;
  }
  .cover-figure { margin: 3rem auto 0; }
  nav.toc {
    margin: 0 auto 4.5rem;
    padding: 1.8rem 2.2rem;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }
  nav.toc .toc-title {
    text-align: center;
    font-family: var(--mono);
    font-size: 0.75rem;
    letter-spacing: calc(0.3em * var(--tracking-scale));
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 1.2rem;
  }
  nav.toc ol {
    columns: 2;
    column-gap: 3rem;
    list-style: none;
  }
  nav.toc li { break-inside: avoid; margin-bottom: 0.35rem; font-size: 0.98rem; }
  nav.toc a {
    color: var(--fg-muted);
    text-decoration: none;
    border-bottom: 1px solid transparent;
  }
  nav.toc a:hover { color: var(--accent); border-bottom-color: var(--accent); }
  nav.toc .n {
    display: inline-block;
    min-width: 2.4em;
    color: var(--accent);
    font-variant: small-caps;
  }
  section { margin-bottom: 4.2rem; }
  .sec-label {
    font-family: var(--mono);
    font-size: 0.75rem;
    letter-spacing: calc(0.3em * var(--tracking-scale));
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 0.5rem;
  }
  h2 {
    font-family: var(--display);
    font-weight: 500;
    font-size: 2.05rem;
    line-height: 1.2;
    color: var(--fg-strong);
    margin-bottom: 1.6rem;
  }
  h2 .numeral { color: var(--accent); margin-right: 0.55rem; }
  p { margin-bottom: 1.25rem; text-align: left; hyphens: none; }
  section > p:last-child { margin-bottom: 0; }
  p.tight-wrap { text-wrap: pretty; }
  @media (min-width: 701px) {
    .loop-instruction { display: block; }
    p.tight-wrap { letter-spacing: -0.005em; word-spacing: -0.02em; }
  }
  strong { font-weight: 600; color: var(--fg-strong); }
  p a {
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid var(--border);
  }
  p a:hover { border-bottom-color: var(--accent); }
  blockquote { font-style: italic; }
  blockquote p { text-align: left; margin-bottom: 0; }
  #s1 h2 + p::first-letter {
    font-family: var(--display);
    float: left;
    font-size: 3.55em;
    line-height: 0.82;
    padding: 0.06em 0.12em 0 0;
    color: var(--fg-strong);
  }
  :global(:root:is(:lang(zh), :lang(ja), :lang(ko), :lang(ar), :lang(fa), :lang(ur), :lang(he), :lang(th), :lang(hi))) #s1 h2 + p::first-letter {
    font-family: inherit;
    float: none;
    font-size: inherit;
    line-height: inherit;
    padding: 0;
    color: inherit;
  }
  :global(:root:is(:lang(zh), :lang(ja), :lang(ko))) h1 {
    line-height: 1.24;
    letter-spacing: 0.02em;
    max-width: none;
  }
  figure { margin: 2.8rem auto; text-align: center; }
  figure :global(.fig-plate) { width: 100%; margin: 0 auto; }
  figure .fig-image { display: block; width: 100%; height: auto; margin: 0 auto; }
  figcaption {
    font-style: italic;
    font-size: 0.9375rem;
    line-height: 1.55;
    color: var(--fg-muted);
    width: calc(100% - 2.5rem);
    margin: 1rem auto 0;
  }
  figcaption a {
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid var(--border);
  }
  figcaption a:hover { border-bottom-color: var(--accent); }
  .quote-figure { margin: 1.6rem 0; text-align: left; }
  .quote-figure blockquote {
    margin: 0 0 0 2rem;
    padding-left: 1.1rem;
    border-left: 1px solid var(--border);
    color: var(--fg-muted);
  }
  .quote-figure figcaption {
    width: auto;
    margin: 0.9rem 0 0 calc(3.1rem + 1px);
    font-style: normal;
  }
  .pull-quote {
    margin: 3.2rem auto;
    padding: 2.4rem 0;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    text-align: center;
  }
  .pull-quote blockquote {
    font-family: var(--display);
    font-size: clamp(1.65rem, 4.4vw, 2.3rem);
    line-height: 1.26;
    color: var(--fg-strong);
  }
  .pull-quote blockquote p { text-align: center; text-wrap: balance; }
  .pull-quote figcaption {
    width: auto;
    margin: 1.5rem 0 0;
    font-family: var(--mono);
    font-style: normal;
    font-size: 0.75rem;
    letter-spacing: calc(0.22em * var(--tracking-scale));
    text-transform: uppercase;
    color: var(--accent-soft);
  }
  footer.coda { text-align: center; margin-top: 5rem; }
  footer.coda .provenance {
    margin-top: 2.6rem;
    padding-top: 1.6rem;
    border-top: 1px solid var(--border);
    font-size: 0.86rem;
    line-height: 1.65;
    color: var(--accent-soft);
    text-align: center;
    font-style: italic;
  }
  .provenance a {
    color: var(--accent);
    font-weight: 700;
  }
  footer.coda .author {
    margin-top: 2.6rem;
    padding-top: 2rem;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    text-align: left;
  }
  footer.coda .author img {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
    display: block;
    border: 1px solid var(--border);
  }
  footer.coda .author-name {
    font-weight: 600;
    font-size: 1.08rem;
    color: var(--fg-strong);
  }
  footer.coda .author-title {
    font-size: 0.78rem;
    letter-spacing: calc(0.22em * var(--tracking-scale));
    text-transform: uppercase;
    color: var(--accent-soft);
    margin-top: 0.2rem;
  }
  .fig-linked {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .fig-linked figcaption {
    order: 1;
  }

  .fig-link {
    display: inline-block;
    margin-top: 0.75rem;
    font-family: var(--mono);
    font-size: 0.75rem;
    letter-spacing: calc(0.24em * var(--tracking-scale));
    text-transform: uppercase;
    text-decoration: none;
    color: var(--accent);
    border-bottom: 1px solid var(--accent-soft);
    padding-bottom: 0.3rem;
    order: 2;
  }

  .fig-link:hover,
  .fig-link:focus-visible {
    color: var(--accent-strong);
    border-bottom-color: var(--accent-strong);
  }
  @media (max-width: 700px) {
    article.essay { padding-block: 3rem 5rem; margin: 0; box-shadow: none; }
    h1 { font-size: 2.2rem; }
    nav.toc ol { columns: 1; }
    p { text-align: left; }
  }
  @media print {
    article.essay { box-shadow: none; margin: 0; max-width: none; }
    nav.toc a { color: var(--fg-muted); }
  }
</style>
