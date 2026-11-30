# Global rules

## Commits and pull requests
- Keep each commit small in scope: one logical change per commit. Split unrelated changes into separate commits.
- Keep commit messages short: a subject line under ~60 characters, imperative mood. Add a body only when the why isn't obvious, and keep it to a few lines.
- Never mention Claude, Anthropic, or AI assistance in commit messages, PR titles, or PR descriptions.
- Never add `Co-Authored-By: Claude`, "Generated with Claude Code", or any similar attribution line or trailer to commits or PRs.

## Reference library
- `/opt/library/README.md` lists open-source React component libraries and page templates (dashboards, landing pages, SaaS starters, blogs, docs).
- Check it before building UI from scratch. Check each repo's license before copying code; never copy from repos marked "No license".

## Agent skills
The engineering skills live in `/home/agent/.claude/skills` (read-only, not part of the repo). Never add them, or the config below, to the repo.

### Issue tracker
GitHub Issues for the repo in `git remote -v`, via the `gh` CLI. PRs as a request surface: no.

### Triage labels
Default vocabulary: each role's label equals its name (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`).

### Domain docs
Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. If they don't exist, proceed silently and don't suggest creating them.
