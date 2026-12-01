# Project memory

## Product intent & audience

- Salary & arrears calculator for the 8th Pay Commission, styled as a playful arcade web app ("Sunset Arcade").
- Audience: government employees / general users checking pay revision figures.
- Must preserve original calculation logic, SEO content, and mobile responsiveness.

## Brand personality & voice

- Playful, arcade-flavored UI; production-quality and polished, not generic.
- Numbers stay factual and match the original calculator exactly.

## Visual design & UX direction

- "Sunset Arcade" aesthetic: playful, game-machine vibe with polished, production-worthy visuals.
- Mobile-first; verified down to 360px width.
- Results become a sticky bottom bar on small screens.
- Data tables scroll horizontally inside cards rather than overflowing the viewport.
- Long title words use word-break to prevent horizontal page push on narrow phones.
- Empty-basic-pay state shows a warning outline + the original "Enter a basic pay to see results." message.
- Share links encode current settings (including selected pay level) and restore them exactly.
- Icons via lucide-react; components imported via `@/` path alias; Tailwind classes for styling.

## Decisions, constraints & rationale

- Original math source files live in `public/logic/` and must be byte-identical to source — never modify or reformat them.
- Self-test harness via `?selftest=1` query param: expects "SELFTEST PASS 8/8" on page and console, covering 4 original cases / 8 checks.
- Default results must match original exactly: new basic ₹46,260; monthly raise ₹22,622 (+65.1%); yearly ₹2,71,464; arrears ₹4,09,320.
- Pay levels are informational only in the original — they do NOT change the basic pay. Tapping a level card only persists the level in the share link; a separate button optionally loads that level's starting pay.
- Build must pass; runtime verification of self-test and narrow-width layout is required at completion.
- Framework/config is DEFAULT_TO_DEV.

## Open questions & assumptions

- Real-device 360px visual QA (especially bottom bar and animations) still needs manual confirmation; only code-level layout checks were possible in this run.
- Assumption: byte-identical `public/logic/` files plus 8/8 self-test guarantee parity with original logic.