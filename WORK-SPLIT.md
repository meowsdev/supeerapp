# Who is working on what (three parallel sessions, 2026-12-31)

There is no git repo here, so this file is the only thing stopping two sessions from
overwriting each other. **Read it before you edit. Edit only your own section's files.**
Need a file in someone else's list? Message that session; do not edit it.

## Session A — "order chat + wallet" (order actions, earnings)

Owns:

- `src/features/order-chat/**` — every file
- `src/features/earnings/**` — every file
- `src/features/navigation/tabs.ts`
- `src/lib/i18n/messages/bn.json` — **nobody else writes this file**; send A the English
  sentences you used and A adds the Bangla
- `src/components/ui/StatTile.tsx`
- `src/features/profile/components/ProfileScreen.tsx`, `ActivityCard.tsx`
- `src/constants/query-keys.ts`
- `src/app/(tabs)/wallet.tsx`
- `src/features/order-placement/**` (the worker's "new order for a client" form)
- `src/lib/permissions.ts`, `src/app/_layout.tsx` (A added one route and one permission)
- `src/features/orders/components/OrdersScreen.tsx` — **one** change only, already made: the `+`
  for a worker (import `Fab`, `can`, `userRole`, three lines). The rest of that file is C's.
- `supeerapp/CLAUDE.md`

Done: wallet tab (Partner only), every Partner/Specialist order action in the `+` menu
(price, arrived, more time, extra charge, work complete, revision done, delivery link,
assign a worker), Switch Account, Company info, site pages, Become a Partner.

## Session B — "release setup"

Owns:

- `eas.json` (new)
- `app.json` — name, slug, icon, splash, android block
- the production `EXPO_PUBLIC_API_URL` slot (`.env`, `app.config`)
- Sentry wiring

Also B's, written earlier and outside the folders above (nobody else edits these four):

- `src/features/orders/OfferActions.tsx`, `OfferCountdown.tsx`, `hooks/useOfferActions.ts`
  (inside C's folder, by C's agreement)
- `src/features/profile/components/worker/**` and `src/features/profile/hooks/useMyOfferings.ts`
- `src/features/earnings/components/PayDueSheet.tsx` and `hooks/useWallet.ts` (inside A's
  folder: A reuses both, so tell B before changing either)

`app.json`, `.env` and any new dependency are root `AGENTS.md` rule 2: the owner's own
approval first. Changing `app.json` needs a prebuild + reinstall — tell A before you do it,
A may be mid-test on the emulator.

## Session C — "orders list + invoice"

Owns:

- `src/features/orders/**` (the list, its filters, search, the order history / receipt
  archive the Client is missing) — except `orders.types.ts`, which A also reads: agree a
  change with A before touching it
- `src/features/invoice/**` (new) and `src/app/invoice/**` — the Client's Invoice (PDF).
  It needs `expo-print` + `expo-sharing`: the owner's approval first, installed with
  `npx @expo/agent-cli install`.

## Nobody touches without saying so

`src/components/ui/**` (except StatTile, A's), `src/lib/**`, `src/theme/**`, `global.css`,
`src/app/_layout.tsx`.
