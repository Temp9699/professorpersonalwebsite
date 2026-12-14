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

Real content (T-006): `npm run seed` loads the professor's CV content in both languages (profile, page texts,
sections, entries, publications, activities, home page). It is safe to re-run: documents are matched by stable
keys and updated, not duplicated. `npm run seed -- --reset` deletes the seeded collections' documents first
(users are never deleted). The seed reads the gitignored `content-import/private.json` (portrait, emails,
admin login — ADR-017); without it, placeholders are used and no admin user is created unless
`SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` are set. Code: `src/seed/`, `scripts/seed.ts`.
