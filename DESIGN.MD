# Orange Panda — Lenticular Products for Museums & Brands

## Mission
Create implementation-ready, token-driven UI guidance for Orange Panda — Lenticular Products for Museums & Brands that is optimized for consistency, accessibility, and fast delivery across e-commerce storefront.

## Brand
- Product/brand: Orange Panda — Lenticular Products for Museums & Brands
- URL: https://www.orangepanda.nl/
- Audience: online shoppers and consumers
- Product surface: e-commerce storefront

## Style Foundations
- Visual style: clean, functional, implementation-oriented
- Main font style: `font.family.primary=Inter`, `font.family.stack=Inter, system-ui, -apple-system, sans-serif`, `font.size.base=21.1666px`, `font.weight.base=700`, `font.lineHeight.base=29.6333px`
- Typography scale: `font.size.xs=16.21px`, `font.size.sm=18.52px`, `font.size.md=21.17px`, `font.size.lg=31.75px`, `font.size.xl=63.5px`, `font.size.2xl=99.22px`
- Color palette: `color.text.primary=#000000`, `color.surface.muted=#ffffff`, `color.text.tertiary=#d0cec4`, `color.surface.raised=#f5f5f5`, `color.surface.strong=#080808`
- Spacing scale: `space.1=1.62px`, `space.2=1.85px`, `space.3=5.29px`, `space.4=6.61px`, `space.5=10.58px`, `space.6=13.23px`, `space.7=15.88px`, `space.8=21.17px`
- Radius/shadow/motion tokens: `radius.xs=2.65px`, `radius.sm=6.61px` | `motion.duration.instant=300ms`, `motion.duration.fast=500ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: cards (258), links (96), buttons (39), inputs (5), lists (2), navigation (1).


## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.
