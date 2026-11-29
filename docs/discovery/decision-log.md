# Decision log

Product decisions, newest first. Entries are added, numbered, dated and superseded by `node .claude/hooks/decisions.mjs` (`add`, `supersede`, `list`, `show`), never typed by hand. An entry is never rewritten: a changed decision is a new entry that supersedes the old one.

### D-003 Access, storage and AI (2026-11-29)
- Status: Active
- Decision: Anyone can sign up (access open); per-person documents; AI off.
- Why: The saved last tip and group size belong to one person; nothing needs AI.
- Decided by: the App Creator (answered by the thread in a scenario run)

### D-002 Build as a web app (2026-11-29)
- Status: Active
- Decision: Web app (server, database, sign-in) with the user module.
- Why: Remembering the last tip and group size per person needs a server and a database.
- Decided by: the App Creator

### D-001 Tip is a preset or a custom percentage (2026-11-29)
- Status: Active
- Decision: The tip is one of the presets 15%, 18%, 20%, or a custom percentage the person types.
- Why: Presets cover the common case in one tap; custom covers a restaurant's own service charge.
- Decided by: the App Creator (answered by the thread in a scenario run)
