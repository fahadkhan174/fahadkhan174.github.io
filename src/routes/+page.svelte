<script lang="ts">
	import { pushState } from '$app/navigation';
	import CogLoader from '@/lib/components/CogLoader.svelte';
	import Envelope from '@/lib/components/Envelope.svelte';
	import Github from '@/lib/components/Github.svelte';
	import Instagram from '@/lib/components/Instagram.svelte';
	import LinkedIn from '@/lib/components/LinkedIn.svelte';
	import { buildMatcher, firstMatchingIndex } from '@/lib/skillMatch';

	// Each hero skill jumps to the first experience card that mentions it or a related term
	// (see skillMatch.ts), and flashes every related word in that card. Cards are read from the
	// page in order, so list new roles at the top (newest first) and they are matched first;
	// no ids or extra classes are needed on a card.
	const heroSkills = ['Java', 'SpringBoot', 'JavaScript', 'ReactJS'];

	let blinkTimers: ReturnType<typeof setTimeout>[] = [];

	function cards() {
		return [...document.querySelectorAll<HTMLElement>('#experience ol > li')];
	}

	function findRanges(root: Element, re: RegExp) {
		const ranges: Range[] = [];
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		for (let node; (node = walker.nextNode()); ) {
			for (const m of (node.nodeValue ?? '').matchAll(re)) {
				const range = new Range();
				range.setStart(node, m.index);
				range.setEnd(node, m.index + m[0].length);
				ranges.push(range);
			}
		}
		return ranges;
	}

	// Scroll to the first card that matches, then flash its matches twice (on, off, on, off)
	// once the scroll has settled.
	function goToSkill(event: MouseEvent, skill: string) {
		const matcher = buildMatcher(skill);
		const all = cards();
		const i = firstMatchingIndex(
			all.map((c) => c.textContent ?? ''),
			matcher
		);
		if (i < 0) return; // no related text anywhere: leave the link's default behaviour alone
		const card = all[i];
		event.preventDefault();
		pushState('#experience', {});
		card.scrollIntoView({
			behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		});
		blink(card, matcher);
	}

	function blink(card: HTMLElement, matcher: RegExp) {
		if (!('highlights' in CSS) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const ranges = findRanges(card, matcher);
		if (!ranges.length) return;
		blinkTimers.forEach(clearTimeout);
		CSS.highlights.delete('skill-blink');

		let started = false;
		const start = () => {
			if (started) return;
			started = true;
			removeEventListener('scrollend', start);
			const highlight = new Highlight(...ranges);
			blinkTimers = [0, 250, 500, 750].map((ms, n) =>
				setTimeout(() => {
					if (n % 2 === 0) CSS.highlights.set('skill-blink', highlight);
					else CSS.highlights.delete('skill-blink');
				}, ms)
			);
		};
		// Where the page will come to rest: the card's top edge at its scroll margin, within the page.
		const margin = parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
		const maxY = document.documentElement.scrollHeight - innerHeight;
		const endY = Math.min(Math.max(scrollY + card.getBoundingClientRect().top - margin, 0), maxY);
		if (Math.abs(endY - scrollY) < 1) return start(); // already in place: no scroll, no scrollend

		addEventListener('scrollend', start);
		// shortcut: browsers without scrollend blink after this delay, not at the exact stop.
		setTimeout(start, 4000);
	}
</script>

<svelte:head>
	<title>Fahad | Full Stack Engineer</title>
	<meta
		name="description"
		content="Fahad is a Full Stack Engineer at IBM building enterprise products with Java, Spring Boot, JavaScript, and React."
	/>
	<meta property="og:title" content="Fahad | Full Stack Engineer" />
	<meta
		property="og:description"
		content="Full Stack Engineer building enterprise products with Java, Spring Boot, JavaScript, and React."
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<main class="bg-background text-ink dark:bg-gray-900 dark:text-[#f5f5f7]">
	<nav
		id="nav"
		class="bg-background/80 fixed top-0 z-10 flex w-full items-center justify-center gap-8 border-b border-(--line) p-4 backdrop-blur-md sm:justify-end sm:px-36 sm:text-xl dark:bg-gray-900/80"
	>
		<a href="#about" class="transition-opacity hover:opacity-60">About</a>
		<a href="#skills" class="transition-opacity hover:opacity-60">Skills</a>
		<a href="#experience" class="transition-opacity hover:opacity-60">Experience</a>
		<a href="#contacts" class="transition-opacity hover:opacity-60">Contacts</a>
	</nav>

	<section id="about" class="flex min-h-screen w-full flex-col justify-center p-4 md:px-36">
		<div class="max-w-3xl">
			<h1 class="mb-4 -ml-[0.06em] text-5xl leading-[1.02] font-medium tracking-tight sm:text-7xl">
				Hi, I'm Fahad.
			</h1>
			<p class="max-w-2xl text-lg sm:text-2xl">
				<span class="text-(--color-accent)">Full Stack Engineer</span> who develops user centric products.
			</p>
			<p class="mb-6 max-w-xl text-lg sm:text-2xl dark:text-gray-300">
				Currently working with <span class="font-bold">IBM⚡</span>
			</p>
			<ul class="mb-8 flex flex-wrap gap-2" aria-label="Top skills">
				{#each heroSkills as skill (skill)}
					<li>
						<a
							href="#experience"
							onclick={(e) => goToSkill(e, skill)}
							class="bg-surface text-ink hover:bg-ink/10 inline-flex min-h-11 items-center rounded-full px-4 text-sm transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-0 sm:text-base dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
							>{skill}</a
						>
					</li>
				{/each}
			</ul>
			<a
				href="#contacts"
				class="inline-flex min-h-11 items-center rounded-full bg-(--color-accent) px-5 font-semibold text-white transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#095963] active:translate-y-0"
				>Get in touch</a
			>
		</div>
	</section>

	<!-- Skills -->
	<section id="skills" class="mb-4 flex w-full flex-col gap-4 p-4 pt-16 md:px-36">
		<h2 class="mb-4 text-2xl font-semibold tracking-tight sm:text-4xl">Skills</h2>
		<div class="flex flex-wrap gap-3">
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Languages</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>Java</li>
						<li>JavaScript</li>
					</ul>
				</div>
			</div>
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Frameworks</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>SpringBoot</li>
						<li>React</li>
						<li>SvelteKit *</li>
					</ul>
				</div>
			</div>
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Databases</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>MongoDB</li>
						<li>MySQL</li>
						<li>Couchbase</li>
						<li>IBM Cloudant</li>
						<li>Cassandra</li>
					</ul>
				</div>
			</div>
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Client Side Tech.</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>HTML, CSS</li>
						<li>MUI, MantineUI</li>
						<li>Bootstrap, TailwindCSS</li>
					</ul>
				</div>
			</div>
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Server Side Tech.</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>Maven, Gradle</li>
						<li>Servlet, JSP’s</li>
						<li>Apache POI, AWS S3, Redis</li>
						<li>Github Actions *</li>
					</ul>
				</div>
			</div>
			<div class="card bg-surface min-w-2/5 flex-auto rounded-xl p-4 md:min-w-1/4 dark:bg-gray-800">
				<div class="mb-4 text-xl">Tools & Agents</div>
				<div>
					<ul class="ml-4 list-disc">
						<li>IDEA, Eclipse</li>
						<li>SQL Dev., VS Code</li>
						<li>IBM BOB</li>
						<li>Claude Code</li>
					</ul>
				</div>
			</div>
		</div>
	</section>

	<!-- Experience -->
	<section id="experience" class="mb-4 flex w-full flex-col gap-4 p-4 pt-16 md:px-36">
		<h2 class="mb-4 text-2xl font-semibold tracking-tight sm:text-4xl">Experience</h2>
		<div>
			<ol class="relative border-s border-(--line) *:scroll-mt-20">
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-fuchsia-500"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Application Developer | IBM <span class="font-normal italic">(Union Bank of India)</span
						>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Mar-2026 To Present</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Java, Springboot, Cassandra, Redis, Apache POI
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								<span class="font-bold">DEMAT</span> services design and implementation including CRUD,
								integration to 3rd party providers and notifications.
							</li>
							<li>
								Designed and implemented the <span class="font-bold">QR Login</span> APIs end to end.
							</li>
							<li>
								Owned the <span class="font-bold">InstaOD</span> stabilization for several months: repeated
								API debugging, payload clarification and troubleshooting with the frontend and testing
								teams.
							</li>
							<li>
								Implemented the <span class="font-bold">Mandate</span> flow BFF and BIZ APIs, with a
								consistent error response format, and integrated them for mobile as well.
							</li>
							<li>
								Implemented the redirect APIs for the <span class="font-bold">FISDOM</span> partner SSO
								integration and coordinated with the FISDOM team on open issues.
							</li>
							<li>
								Extended the <span class="font-bold">Document Generator</span> from PDF to DOCX, XLSX
								and CSV, with v2 APIs and CMS-based templates.
							</li>
							<li>
								Added <span class="font-bold">Channel ID</span> to the ASBA/IPO, Lending LAD and BBPS
								flows across the BFF, BIZ and command services, and fixed the FASTag failure.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Application Developer | IBM <span class="font-normal italic">(IBM Italy)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Nov-2023 To Dec-2025</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Java, Springboot, Cloudant, IBM DB2, Node, Apache
						POI, IBM COS SDK
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Migrating a X-platform application to cloud services build upon Springboot and
								Angular, following microservices design.
							</li>
							<li>
								Implemented the <span class="font-bold">authentication</span> mechanisms using cookies
								and related session APIs for FE integration.
							</li>
							<li>
								Create and integrate APIs to show <span class="font-bold">IBM DB2</span> data in new
								interface till the time old application is not sunset.
							</li>
							<li>
								Created <span class="font-bold">NodeJS script</span> to backup data from Cloudant and
								store into S3 buckets using IBM COS SDK.
							</li>
							<li>
								Proposed and implemented use of <span class="font-bold">Javadoc-Scribe library</span
								> to maintain swagger API-docs using standard java-docs at controller and method mappings.
							</li>
							<li>
								Integrate multiple third-party libraries such as <span class="font-bold"
									>Apache POI, Java Email, newer Cloudant SDK</span
								> for performance metrics etc. single handedly.
							</li>
							<li>
								Closely working with client personnel's to understand the requirements/existing
								functionalities to be transformed to newer tech stack.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Application Developer | IBM <span class="font-normal italic">(AMEX)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Dec-2022 To Nov-2023</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Springboot, Vertx, Couchbase
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Enhancing and maintaining a number of platform repos that are consumed by other
								teams as dependencies ex- kafka-client, rest-client etc.
							</li>
							<li>
								Worked on creating <span class="font-bold">scheduler scripts</span> for cleaning up db,
								redundant data or data fixes.
							</li>
							<li>
								<span class="font-bold">Version upgrades</span> for platform repos dependencies, troubleshoot
								issues, code reviews etc.
							</li>
							<li>
								Involved in all phases of SDLC from analysis, design, development, testing,
								implementation and maintenance.
							</li>
							<li>
								Trained new members on application functionalities and troubleshooting errors.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						IT Analyst | TCS <span class="font-normal italic">(Microsoft)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Apr-2022 To Aug-2022</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Springboot, Couchbase, ReactJS
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Worked on migrating a monolith application to Springboot based <span
									class="font-bold">microservices</span
								>
								architecture with frontend built in <span class="font-bold">ReactJS</span>.
							</li>
							<li>
								Created a feature where we use <span class="font-bold">docfx</span> tool to create blobs
								for repo, store in Azure storage and serve content through webapp deployed over Azure
								webservices.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						IT Analyst | TCS <span class="font-normal italic">(Motorola Solutions Enterprise)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Jan-2020 To Feb-2022</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> ReactJS, MUI, Redux Thunk
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Implementation of frontend features using <span class="font-bold"
									>ReactJS, Redux Thunk, Material UI framework
								</span> etc.
							</li>
							<li>
								Involved in the Requirement Analysis for features, discussions on Design and
								Development.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Systems Engineer | TCS <span class="font-normal italic">(Royal Bank of Scotland)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Jan-2019 To Dec-2020</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Redux, React Bootstrap, React-Table
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Created web application components using React Along with customer WebSDK, used
								third party libraries like Redux, React Bootstrap, React-Table etc.
							</li>
							<li>
								Worked on design documents based on the features and functionalities to provide with
								the migrated application on newer technology stack.
							</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Systems Engineer | TCS <span class="font-normal italic">(Astellas Pharma)</span>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Sep-2017 To Dec-2018</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Springboot, MongoDB
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Worked on Spring MVC for development and act as first level support for customer
								problems, prepared various POCs build on Java, Spring and MongoDB.
							</li>
							<li>Involved in analysis and requirement gathering for new features.</li>
						</ul>
					</div>
				</li>
				<li
					class="card bg-surface ms-6 mb-3 rounded-2xl px-4 py-3 leading-relaxed sm:px-5 sm:py-4 dark:bg-gray-800"
				>
					<span class="absolute -start-4 flex h-8 w-8 items-center justify-center">
						<span class="h-2.5 w-2.5 rounded-full bg-black dark:bg-white"></span>
					</span>
					<h3 class="text-lg leading-tight font-medium sm:text-2xl">
						Assistant System Engineer | TCS <span class="font-normal italic"
							>(Projects and Development India Ltd.)</span
						>
					</h3>
					<p class="mb-1 text-sm opacity-70 sm:text-base">Aug-2016 To Aug-2017</p>
					<p class="mb-1 text-base sm:text-xl">
						<span class="font-bold italic">Tech:</span> Java, Documentum
					</p>
					<div class="ml-4">
						<ul class="flex list-disc flex-col gap-1">
							<li>
								Involved in Development Support activities, worked extensively on java to create
								custom actions in Documentum.
							</li>
							<li>
								Creating cron jobs running java scripts to create periodic reports & prepared
								management reports and perform daily/weekly checklists.
							</li>
						</ul>
					</div>
				</li>
			</ol>
		</div>
	</section>

	<!-- Contacts -->
	<section
		id="contacts"
		aria-labelledby="contact-heading"
		class="flex min-h-50 w-full scroll-mt-24 flex-col gap-4 p-4 pt-16 pb-12 md:px-36"
	>
		<div class="max-w-3xl">
			<h2 id="contact-heading" class="text-2xl font-semibold tracking-tight sm:text-4xl">
				Let’s Connect
			</h2>
			<p class="mt-2 text-lg dark:text-gray-300">
				Have an opportunity or a technical problem to discuss? I’d be glad to hear from you.
			</p>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<a
				href="mailto:fahadkhan174@gmail.com"
				class="inline-flex min-h-11 items-center gap-2 rounded-full bg-(--color-accent) px-5 font-semibold text-white transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#095963] active:translate-y-0"
				>Email <Envelope classes="h-6 w-6 fill-current" />
			</a>
			<a
				href="https://github.com/fahadkhan174"
				target="_blank"
				rel="noreferrer"
				aria-label="GitHub (opens in a new tab)"
				class="bg-surface inline-flex min-h-11 items-center rounded-full p-3 transition-[background-color,color] hover:bg-gray-200 hover:text-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700"
				><Github classes="h-6 w-6 fill-current" /></a
			>
			<a
				href="https://www.linkedin.com/in/mohd-fahad-123205101/"
				target="_blank"
				rel="noreferrer"
				aria-label="LinkedIn (opens in a new tab)"
				class="bg-surface inline-flex min-h-11 items-center rounded-full p-3 transition-[background-color,color] hover:bg-gray-200 hover:text-[#0a66c2] dark:bg-gray-800 dark:hover:bg-gray-700"
				><LinkedIn classes="h-6 w-6 fill-current" /></a
			>
			<a
				href="https://instagram.com/fahad_clicks_"
				target="_blank"
				rel="noreferrer"
				aria-label="Instagram (opens in a new tab)"
				class="bg-surface inline-flex min-h-11 items-center rounded-full p-3 transition-[background-color,color] hover:bg-gray-200 hover:text-[#d62976] dark:bg-gray-800 dark:hover:bg-gray-700"
				><Instagram classes="h-6 w-6 fill-current" /></a
			>
		</div>
	</section>

	<!-- Animation -->
	<div class="hidden h-50 w-full flex-col gap-4 p-4 md:px-36 lg:flex">
		<CogLoader />
	</div>
</main>
