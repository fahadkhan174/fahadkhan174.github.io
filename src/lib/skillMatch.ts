// Related words for each hero skill. A skill also matches its own name.
export const skillTerms: Record<string, string[]> = {
	Java: ['java', 'javadoc', 'spring', 'springboot', 'spring boot', 'vertx', 'maven', 'gradle'],
	SpringBoot: ['springboot', 'spring boot', 'spring', 'java', 'maven', 'gradle'],
	JavaScript: ['javascript', 'typescript', 'js', 'node', 'nodejs', 'node.js', 'ecmascript'],
	ReactJS: [
		'react',
		'reactjs',
		'react.js',
		'react bootstrap',
		'react-table',
		'redux',
		'redux thunk',
		'jsx',
		'mui',
		'material ui'
	]
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

// Case-insensitive, whole-word, longest term first (so "React-Table" beats "React"),
// and a space in a term matches any run of whitespace (text wraps across lines).
export function buildMatcher(skill: string): RegExp {
	const terms = [...new Set([skill, ...(skillTerms[skill] ?? [])].map((t) => t.toLowerCase()))];
	const alternatives = terms
		.toSorted((a, b) => b.length - a.length)
		.map((t) => escape(t).replaceAll(' ', String.raw`\s+`));
	return new RegExp(String.raw`(?<!\w)(?:${alternatives.join('|')})(?!\w)`, 'gi');
}

// Index of the first text that contains a match, or -1.
export function firstMatchingIndex(texts: string[], matcher: RegExp): number {
	return texts.findIndex((t) => t.search(matcher) >= 0);
}
