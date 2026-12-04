import { describe, it, expect } from 'vitest';
import { buildMatcher, firstMatchingIndex } from './skillMatch';

const found = (skill: string, text: string) => text.match(buildMatcher(skill)) ?? undefined;

describe('buildMatcher', () => {
	it('lets Java match spring and springboot', () => {
		expect(found('Java', 'Built on Springboot and Spring MVC')).toEqual(['Springboot', 'Spring']);
	});

	it('lets SpringBoot match java and spring', () => {
		expect(found('SpringBoot', 'Java services using Spring')).toEqual(['Java', 'Spring']);
	});

	it('lets JavaScript match typescript, node, nodejs and node.js', () => {
		expect(found('JavaScript', 'TypeScript, Node, NodeJS and node.js')).toEqual([
			'TypeScript',
			'Node',
			'NodeJS',
			'node.js'
		]);
	});

	it('does not match inside longer words', () => {
		expect(found('Java', 'Javanese and JavaScript')).toBeUndefined();
		expect(found('JavaScript', 'NodeJS')).toEqual(['NodeJS']);
	});

	it('takes the longest related term', () => {
		expect(found('ReactJS', 'React-Table and React Bootstrap')).toEqual([
			'React-Table',
			'React Bootstrap'
		]);
	});

	it('matches a multi-word term across a line break', () => {
		expect(found('SpringBoot', 'Spring\n  Boot')).toEqual(['Spring\n  Boot']);
	});

	it('still matches the skill itself when it has no related terms', () => {
		expect(found('Rust', 'wrote some rust')).toEqual(['rust']);
	});
});

describe('firstMatchingIndex', () => {
	it('returns the first text with a match, or -1', () => {
		const texts = ['Vertx, Couchbase', 'Springboot, ReactJS', 'Redux'];
		expect(firstMatchingIndex(texts, buildMatcher('ReactJS'))).toBe(1);
		expect(firstMatchingIndex(['nothing'], buildMatcher('ReactJS'))).toBe(-1);
	});
});
