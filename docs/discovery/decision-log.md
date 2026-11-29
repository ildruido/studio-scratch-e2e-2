# Decision log

Product decisions, newest first. Entries are added, numbered, dated and superseded by `node .claude/hooks/decisions.mjs` (`add`, `supersede`, `list`, `show`), never typed by hand. An entry is never rewritten: a changed decision is a new entry that supersedes the old one.

### D-001 Tip is a preset or a custom percentage (2026-11-29)
- Status: Active
- Decision: The tip is one of the presets 15%, 18%, 20%, or a custom percentage the person types.
- Why: Presets cover the common case in one tap; custom covers a restaurant's own service charge.
- Decided by: the App Creator (answered by the thread in a scenario run)
