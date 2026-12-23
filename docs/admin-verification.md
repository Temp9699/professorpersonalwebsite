# Local redesign verification

Use [local setup](admin-release.md) first. These results use an isolated loopback PostgreSQL 19 cluster, a disposable copy of bilingual pre-redesign fixtures and a separate upload directory. No production dump or private source media is required. A placeholder portrait allows image comparisons.

## Reproduce

Set NEXT_DIST_DIR=.next-agent, NEXT_PUBLIC_SERVER_URL=http://localhost:3222 and E2E_PORT=3222 in both terminals. Confirm DATABASE_URL and PAYLOAD_MEDIA_DIR point to the disposable resources. Confirm no other process owns the port. The browser suite assumes a seeded database with transferred pages.

```sh
npm run generate:types
npm run generate:importmap
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run lint
npm run i18n:check
npm run test:int
npm run build
npm start -- -p 3222 -H 127.0.0.1
```

In a second terminal with the same environment set E2E_REUSE=1 only after verifying the server. Run the following checks.

```sh
npm run test:e2e -- --workers=1 --reporter=list --timeout=90000
git diff --check
```

## Evidence

### Current editor follow-up

- The updated production build and 115 integration tests passed. The font tests cover invalid choices, draft isolation and publishing the selected family across languages. Pixel conversion tests retain the existing size scales.
- All 27 Chromium tests passed, including inherited values, editable inherited rich text, hidden Gallery photo control, dashboard order, Selected Work row anchors in both locales, and the private Appearance sample with numeric size and font changes and reset.
- The 52 public route and viewport visits completed without horizontal overflow, page errors, HTTP errors or Thai script on the English site. The sample preview was inspected in both editing locales. The earlier baseline PNG equality predates the intentional shared header removal.

- Baseline at dd92813 used a separate checkout. 110 integration tests passed. The isolated browser run passed 16 of 17. Literature detail navigation exceeded the original timeout. The new feedback replaces detail screens with list actions.
- Development schema initialization and transfer ran on empty PostgreSQL and a restored local archive. Each created 12 documents, then zero on a second pass. The archive restore reported one already-present public schema and no other restore errors. Verification compares mapped live and draft fields including arrays, row IDs and media references. The integration test covers different headings, a pending translation and immutable page keys. A clean installation and the populated copy both built successfully. The empty installation served all 26 language and page combinations with HTTP success and a main region.
- Type generation, import map generation, TypeScript and catalog parity passed. Lint reported four existing unused-parameter warnings in the legacy migration. The 115 integration tests include date validation, ordering ties, trash and restore, single-language content, pending translations, draft appearance validation, published access and media references.
- All 25 Chromium tests passed. Coverage includes 13 page shortcuts, About locale switching and live draft isolation, outlined publication preview, a real PDF upload, denied anonymous draft access, deletion blocked during draft and after publication, an anonymous newly published degree with both actions, a phone preview toggle, contrast and reset controls, language routing, menus, activity redirects and plain unlinked contacts.
- The 52-route and viewport checks completed without recorded errors, overflow or visible Thai script on English pages. All four About captures matched the baseline byte for byte after restoring defaults. For visual comparison, open About at 375×900 and 1440×900 in both languages. Wait for fonts and hide the Next development indicator. Compare full-page PNG hashes with the archived version using the same fixtures and browser. For the route scan visit Home and all 12 fixed routes in both languages at both widths, check document width, console and HTTP errors and visible Thai characters in English. Tab from the top on About to check initial keyboard focus.
- The release build exposed stale cached HTML after publication. Regression checks open fresh visits after publishing and restoring the heading size. The frontend layout now waits for the incoming request before reading the CMS. Account for the additional database work in staging load tests.

## Human and service checks still open

Have the professor publish a publication with a link and file, move a contact, edit About, change the shared portrait on Home and try a heading size in Appearance. Verify the experience with a narrow device and keyboard, long Thai copy, both publishing directions and a failed upload. Reopen a Gallery draft containing a heading, hyperlink, image, alt text and caption. Check restored versions, representative old numeric bookmarks and actual imported names. Obtain fluent Thai review and owner approval. Staging storage, email recovery, production migrations and infrastructure rollback require their own rehearsal. Automated checks do not constitute acceptance.
