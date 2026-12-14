# Professor personal website

Bilingual (Thai / English) academic website built with Payload CMS 3 embedded in Next.js (App Router)
and PostgreSQL. Started from the official Payload `website` template; template collections, blocks and
plugins were removed in T-002.

- Project rules and commands: `CLAUDE.md`
- Requirements and routes: `docs/spec.md`
- Collections and globals: `docs/content-model.md`
- Localization and helper usage: `docs/i18n.md`
- Decisions: `docs/decisions.md` · Work queue: `docs/backlog.md`

Local development:

```bash
docker compose up -d postgres
npm install
npm run dev        # http://localhost:3000 (site), http://localhost:3000/admin (admin)
```
