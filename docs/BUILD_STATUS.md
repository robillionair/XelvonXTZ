# Website build status — 13 November 2026

Last verified implementation commit: `9a1e821`.

ANANSI beta page is live at `https://robillionair.com/Anansi`. Git-connected Cloudflare build `55a5de6e-0691-4746-aea6-f32c7cdc38ef` succeeded. Production browser signup and full Windows installer download verified; SHA256 `2b0c1c7980b7cf8c62b1d9b621723276ef943208d988ea579a62494da5408d74` matches the packaged pilot. Direct/unauthorized access denied. See [operations and evidence](ANANSI-beta-operations.md) and [acceptance plan](ANANSI-beta-page-plan.md).

14/14 tests pass, production Worker dry-run passes, actual local runtime HTTP and restart persistence pass, desktop/mobile browser inspection passes. The one spider works across public pages. Linux is coming soon. Pilot is unsigned with plaintext workspaces/backups; no production application/security certification is implied.

These documentation/evidence updates do not change runtime code. The application repository is separate; do not infer its last verified application commit from this website record.
## 14 December 2026 — Studio visuals and directory

Acceptance against f2cab06 covers preserving the video and editorial copy, showing all 18 supplied links, reducing image and rendering costs, and supporting native scroll transitions. All 18 tests passed. Six WebP images total 1,248,450 bytes versus 1,560,011 bytes. LinkedIn, Medium and IMDb require manual external verification. Rebuild the homepage CSS with npx tailwindcss@3.4.17 -c studio.config.cjs -i studio.css -o public/studio.min.css --minify.
December 14 motion pass over 4ef4312. Acceptance covered successful catch, release on pointer escape, missed jump, motion preferences and existing download/link flows. All 20 tests passed. Footer video unchanged.
December 14 follow-up from fc79ab7. Native cursor restored, spider lighting and tapered limbs revised, reversible scroll reveals added. Existing footer preserved. All 21 tests passed.
