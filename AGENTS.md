<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## ValaTube Studio architecture
- Phase 01 is frontend-only: no backend, auth server, or external API calls; actions needing them must show an "unavailable" notice, never a false success.
- Signed-in pages live under the pathless `_studio` layout (`src/routes/_studio.*.tsx`), which wraps them in `AppShell`; add new modules there and register them in `src/lib/nav.ts`.
- Demo credentials live only in `src/lib/demo-auth.ts` so they can be swapped for real auth later.
- All sample data lives in `src/data/`; route files must not export non-route values (breaks code splitting).
- Local edits persist through `useLocalState` (prefix `vt:data:`) so "Reset demo data" can clear them.
- Local-state setters persist immediately and broadcast changes/reset to mounted subscribers; shared records must use the same key to stay consistent across pages.
- Scheduling stores date and time together and validates against the browser clock; it never calls a publishing service.
- Shared UI building blocks are in `src/components/app/kit.tsx`, charts in `charts.tsx`; reuse them rather than re-styling per page.
- Dark theme is default (`html.dark`); colours come only from tokens in `src/styles.css`.
- The standalone screenshot handover uses a native modal dialog and navigates only currently filtered captures, so offline viewing retains keyboard focus and filter context.
- Screenshot comparison uses two independent panes from the filtered capture set; CSV exports retain relative image paths for portable offline handovers.
- Standalone screenshot favorites use stable relative capture paths in browser storage, with a session-only fallback notice when storage is blocked; this keeps the offline handover frontend-only.
- The standalone screenshot index keeps editable notes in browser storage keyed by relative capture path and includes saved note text in its search, preserving offline use.
