@AGENTS.md
@../AGENTS.md

# supeerapp — the mobile app

The same product as `master-web`, for the three roles that use a phone: **Client, Partner, Specialist**.
The office roles (admin, manager, counselor) stay on the web.

## Styling is NativeWind, always

Every style is a Tailwind class. **No `StyleSheet.create`, no inline `style={{…}}`**, except where React Native
takes no className: a gradient's colour stops, `ActivityIndicator`, `placeholderTextColor`, a computed size. Those
few read from `src/theme/colors.ts`, which mirrors the tokens.

- The design system is `global.css` (Tailwind v4, configured in CSS — there is **no** `tailwind.config.js`).
  A colour, a font or a type step is added there and nowhere else.
- Colours are the brand tokens only: `bg-primary`, `text-ink`, `text-muted`, `border-line`, `bg-surface`,
  `bg-brand-pink` … Never a raw hex in a component.
- **The whole app's background is `#EEF0F9`** (`bg-canvas`, owner 2026-12-31). `Screen` wears it by default, so a
  screen never names its own background; pass `background` only where a screen is deliberately something else.
  `bg-surface` (`#F7F5F3`) is not the page — it is the soft fill of a tile, a row or a quiet chip inside a white card.
- Text is drawn by `<AppText variant="…">`, never a bare `<Text>` with a font size. The scale is the
  `type-*` utilities in `global.css`.
- **Two faces, by how much there is to read** (owner, 2026-12-31). **Google Sans** for the short things —
  `title`, `heading`, `action`, `bodyStrong`, `label`, `price`, `tab`: a title, a tab's word, a chip, a button, a price.
  **Roboto** for the long ones — `body` and `caption`: a paragraph, a description, a caption. Picking the
  variant picks the face; never name a family in a component.
  **Roboto carries no Bangla**, so `AppText` puts `font-long-bn` (Noto Sans Bengali) over those two steps
  while the app is in Bangla. Google Sans has both scripts, so every other step is the same in both
  languages. A new reading-sized step goes in `READING_VARIANTS` too, or its Bangla will be left to
  whatever face the phone substitutes.
- Every border is 1px (`hairline`, or `border`), gradient ones too. Never 2px.
- Gradients run corner to corner, yellow top-left → blue bottom-right. `<Button>` and `<GradientBorder>` already
  do it; do not hand-roll one.
- **A picked thing wears `<SoftTint>`, never a flat wash.** It is master-web's `chip-soft` / `chip-soft-warm`: the
  airy brand tint over white, for a selected chip, the chosen tab's pill, a picked day or time window, a section's
  icon square. `bg-brand-pink/15` and friends are not it — a hand-mixed opacity of one accent is off-brand.
  **Two exceptions. `SegmentedTabs`** (owner's mockup, 2026-12-31): its picked half is white with a hairline
  and a soft shadow. Its track is already white, so a tint there would be the only colour on a colourless
  surface; the lift says which half is chosen instead. 
  **And `Chip`** (owner’s screen, 2026-12-31): the picked filter chip is a solid ink pill with white words,
  one look in every row — the tint and the `solid` prop that chose between them are gone.
  **And the tab bar** (owner's screen, 2026-12-31): the chosen tab's pill is flat `bg-canvas` (#EEF0F9),
  the app's own background lifted onto the white bar. A brand tint beside four grey marks read as
  decoration, not as "you are here".
- **Warm (pink → red) belongs to Tap to Schedule alone**: the button that opens the picker (`variant="outlineWarm"`),
  the bar, the picked day, the picked window, Confirm. Everywhere else the chosen thing is the cool tint.
- A **price** is `text-primary`, never an accent. An **error** is `text-danger` / `border-danger`, never `brand-red`.
  Badges, dots and progress bars stay solid `bg-primary`: the gradient marks actions only.

## Where code goes

```
src/app/          routes only — each file is a screen, 1–10 lines, re-exporting a feature component
src/features/     the real code, one folder per feature (components/ hooks/ *.service.ts *.types.ts)
src/components/ui       the primitives: AppText, Button, Card, Input, Avatar, Chip, Badge, Skeleton, …
src/components/layout   Screen, Header, LoadingScreen
src/lib/          api, socket, storage, auth tokens, i18n, permissions, format
src/store/        zustand stores
src/theme/        the JS mirror of the CSS tokens, and the fonts
src/constants/    config, query keys, storage keys
src/types/        shared types (role, user, api envelope)
```

A screen never calls axios: it calls a hook, the hook calls a service, the service calls `api`.

## Pictures and sounds live in `assets/`, by what they are for

Four folders, and a file belongs to exactly one (`assets/README.md` is the full map, owner 2026-12-31):
`app-icon/` what the phone and the browser show outside the app (only `app.json` reads these),
`brand/` the supeer marks the app draws, `icons/tab/` the owner's drawn tab marks as the SVG files they
came in, `sounds/` what the app plays.

Every other icon comes from **Hugeicons**, never from a file. A picture nothing loads is deleted, not kept:
Expo's starter icons and splash were removed on 2026-12-31.

## Code a human can read (mandatory)

Root `AGENTS.md` rule 5 in this app's own words. It holds for new code and for any file you touch.

- **Reuse before you write.** Before adding a component, a hook, a helper or a type, look for the one that already
  does it: `components/ui` for primitives, `components/layout` for Screen/Refreshable/SheetFrame, `lib/` for api,
  format, i18n and permissions, `hooks/` for the keyboard and refresh pieces. A second copy of the same logic is a
  bug waiting to happen — pull the shared part into one of those places and let both callers use it.
- **No duplicated pattern.** The same card, row, sheet, empty state or field appearing twice means one component
  with props, not two files. Copy-paste between features is not allowed; if two features need it, it moves up to
  `components/ui`.
- **No dead code.** No commented-out blocks, no unused export, no `any` to get past the typechecker, no file kept
  "for now". Delete it — git has it.
- **Under 500 lines, and far under it here.** A screen is small named components put together, each doing one
  thing: today no file in `src/` is over 200 lines, and that is the bar to keep. A file that passes 500 needs a
  reason written in a comment at its top, and it is split along what it *does* (one hook per concern, one component
  per piece of the screen, helpers in a file beside the thing they help), never at the line that happens to be 500th.
- **Component-based, never a screen in one file.** A route file is 1–10 lines. The feature component composes
  sections; a section does not reach into another feature's internals. Data lives in a hook, requests in a service.
- **The name is the explanation.** `isWaitingForOnlinePayment`, not `check2`. A comment says *why*, never what the
  next line does.
- **The folder tree tells the truth.** A file lives in the feature it belongs to; moving one feature means moving
  one folder.

Splitting a shared piece other features depend on is a change to the existing system: ask the owner first (rule 2).

## The app opens on the catalog, not on a login

Browsing is open to everyone, exactly as on the web. The app starts on the services list with no account, and
the question "who are you?" comes only at the action that needs it — placing an order, opening a chat, paying.

- `useRequireAuth()` (`features/auth/hooks/useRequireAuth.ts`) is the only way to ask: it runs the action when
  they are in, and pushes the login modal when they are not.
- There are **no route guards**. `app/_layout.tsx` mounts every route for everyone; `(auth)` is a modal that an
  action pushes and that closes itself once the code is verified.
- A screen that is empty without an account (Orders) says so and offers the way in; it does not fire the request.

## Signing in is one sheet, and it renames its own button

The whole of it — the number, the code, what went wrong — happens in
`features/auth/components/LoginScreen.tsx` over a dimmed catalog. There is no second screen for the code.
`features/auth/hooks/useLoginFlow.ts` holds the rules; a component never decides them (owner's screens, 2026-12-30):

- The number is white and empty, then **fills** (`bg-field`) the moment it is focused or holds something. Every
  field in the sign-in and profile forms says "I hold something" the same way: `<Input tone="form">`.
- **Send OTP** stays disabled until all 11 digits are there.
- A code going out **locks the number** and wakes the six boxes. The button becomes **OTP Sent** (disabled), then
  **Confirm** at the first digit typed, and is enabled at the sixth.
- A refused code turns every box **red**, says how many tries are left, then clears the boxes and **hands the
  number back** so it can be corrected. Changing the number starts again at Send OTP.
- When the resend wait runs out, the countdown becomes a **Resend OTP** link and the button is Send OTP again.
- Verified: a profile that is already complete goes back to whatever asked for the login; anything missing goes to
  **Complete profile** (`features/profile/`), which is the only screen that can ask for it.

## The profile is read as facts and changed as a form

Two readings of the same details, never two sets of fields (owner's screen, 2026-12-31):

- **At rest**: `ProfileView` — the photo (their initial when there is none), then `ProfileFacts`, which is
  the form's own two sections and labels drawn as `<FactRows>`: label over value in one filled stack with
  rounded ends and a hairline between the rows. **No boxes.** A locked `Input` used to stand in for this,
  and a field with a cursor and a placeholder in it reads as a form nobody is allowed to fill in.
- **The number hides its middle** here — `0184****224` (`maskPhone`). Whole in the form, where it is read
  and changed.
- **Edit is a named button in the header**, not a pencil on the photo's corner, and the header puts its
  title on the left to make room for it (`<Header align="left">`, the only screen that does). The photo is
  a button only while the form is open.
- **A review is the person who wrote it**: their circle and name, the day under it, the stars on the right,
  what they wrote below. The backend sends no photo with a review, so the circle is their initial.
- **Language is its own panel** with the two halves in a `SegmentedTabs` track, and **Log out is its own**,
  headed *Account*. The drawing heads that last card "Language" too, which is the panel above it copied by
  mistake.
- Everything between Activity and Language — the money, a worker's lists, Support, Switch Account, the
  company, the written pages — is not in the drawing and stays: on a phone the profile is their only door
  to those.

## The profile is one form, shown twice

`features/profile/` holds the person's details once. **Complete profile** and **Edit profile** are the same
component with the same hook — never two forms that must be kept in step (owner, 2026-12-30):

- `ProfileForm` = photo + `PersonalCard` (name, username, the verified number, read-only) + `AddressCard`
  (district, upazila, detail address). `readOnly` is the profile at rest; the pencil on the photo turns it into
  the form, the ✕ or Cancel drops what was typed.
- `useProfileForm(onSaved, follow)` saves in the web's order: `PATCH /auth/complete-profile`, then the default
  address, then a fresh `/auth/me`. `follow` lets the read-only profile pick up a pull-to-refresh; it is off
  while someone is editing, so a background refresh can never wipe what they have written.
- Under it, `ActivityCard`: completed orders, rating, money (spent for a Client, earned for a Partner or
  Specialist) and the reviews they were given, from `GET /partner-review/me/received`.
- The photo is a button while the form is open: `useProfilePhoto()` picks it (`expo-image-picker`, library only,
  cropped square), sends it to `POST /uploads/profile-photo` and saves the link with `PATCH /auth/complete-profile`
  at once — a picture has no Save button. The backend takes JPG, PNG and WEBP up to 5 MB.

## The keyboard never covers what is being typed in (mandatory)

Android does not resize a React Native screen for the keyboard, and `KeyboardAvoidingView` does nothing without
that resize — which is how a field at the bottom of a form ends up behind the keys. Two shared pieces fix it, and
every scrolling screen already has them:

- `useKeyboardInset()` (`hooks/useKeyboardInset.ts`): how much the keyboard is covering. `Screen` and the sign-in
  sheet pad themselves by it, so a pinned footer lifts instead of being buried.
- `useKeyboardAwareScroll()` (`hooks/useKeyboardAwareScroll.ts`): measures the focused field against the top of the
  keyboard and scrolls exactly the difference. Spread it onto the ScrollView — `Screen`, `Refreshable` and
  `SheetFrame` do.

A new scrolling screen uses `<Screen scroll>` or `<Refreshable>` and gets both. Never add `KeyboardAvoidingView`.

## The backend answers plainly: no envelope, no unknown query

Two things cost the orders list a crash, so they are written down (2026-12-30):

- There is **no `{ success, data }` envelope**. A service reads axios's `response.data` and is done. Anything typed
  `ApiResponse<T>` was a guess and is gone.
- The backend validates with `forbidNonWhitelisted`, so **a query parameter it does not know is a 400**, not an
  ignored extra. `GET /orders` takes paging only: the status chips filter the list in `ordersService.list`.
- The list returns **whole order rows** (`referenceCode`, `orderStatus`, `totalPrice`, `bookingDetail`, nested
  `client` / `partner`), not a summary. `toOrderSummary` in `features/orders/orders.types.ts` is the one place that
  turns one into what a card shows, and who the "other side" is depends on the role looking.

## Every chat is the same chat (mandatory)

`features/chat/` is what any chat is made of, and it belongs to no feature: the order's chat, the Inbox's thread
with one partner and Support all read and write through it (owner, 2026-12-31). A feature never reaches into
another feature's chat pieces, and a second copy of a bubble, a tick or a message box is never made.

- **`chat.types.ts`**: `ChatMessage`, `MessageType`, `MessageSender`, `ChatSession`, `ChatReadPerson`.
- **`chat.service.ts`**: reading and sending in one conversation — `messages`, `send`, `sendImage`, `sendVoice`,
  `markRead`. Each carries an **optional `orderId`**: given, the message is in that order's tab; left out, it is
  the conversation's own thread, which is all a direct thread with a partner ever has.
- **`hooks/useConversation(conversationId, orderId?)`**: the messages oldest-first, the three ways to add to
  them, and the socket (`joinConversation` / `newMessage`) that keeps them live. Every chat screen is built on
  it; `useOrderChat` and `useDirectChat` only add what is their own.
- **`components/`**: `ChatTimeline`, `MessageBubble`, `MessageTicks` (and `ReadTicks`, the glyph alone),
  `DaySeparator`, `CallLogBubble`, `ChatComposer`, `ComposerBox`, `VoiceRecordBar`. Plus `call-log.ts`,
  `read-state.ts` and `attach-failure.ts`.
- **`ChatTimeline` knows nothing about orders.** What is not a message but belongs in the line — an order's
  status moves — is handed to it already drawn, as `extras={[{ id, at, node }]}`; `OrderChatScreen` is what
  turns `useStatusLog` into those nodes. A chat with no extras (a partner thread) carries no order code at all.

## The Inbox is who you are talking to, and who you could

`features/inbox/` is the Inbox tab (owner's screens, 2026-12-31): two halves over one list.

- **My Inbox** is the person's own threads, one per partner — `GET /chat/conversations?direct=true`. Who a
  thread is with depends on who is looking (`otherSide`): a client's are with partners, a partner's with clients.
- **The right half is the partner directory and its filter at once**: tapping it opens a short list — All
  Partner / Digital Service / Home & Field Service — and the half wears whichever was picked. All Partner and
  Digital Service answer the same today; **Home & Field says "This feature is under development" and nothing
  moves**, because those partners are not in the directory yet.
- **Under it, the filters**: the chips are the digital **main services** (`/catalog/main-services`,
  kind `DIGITAL`), and picking one pins its **sub-services** to the right of the row as the "All Services"
  list — the very rows a partner sets as their skills (`ServiceAssignee`). The partners left after both come
  from `GET /service/partners/discover`.
- **Whoever can answer now is at the top.** The directory is ordered online first, then still taking work,
  then the best rated, then the nearest (owner, 2026-12-31) — a client's own questions, in that order. Each
  card wears a `<PresenceDot>`: green means their app is open with working data, grey means an answer waits.
  A partner who switched their own find-me off is not in the list at all.
- **The whole tab needs an account.** Signed out it says "Log in to see your inbox" and offers the way in,
  exactly as Orders does — neither half is drawn and no request fires. The catalog is the one thing a guest
  browses (owner, 2026-12-31; it replaced an earlier "let a guest filter" of the same day).
- **Only a client gets the right half.** `can(role, 'inbox.findPartners')` — a Client only. A Partner or a
  Specialist has My Inbox and nothing else: they answer whoever wrote to them and are given no way to go
  looking for people to write to (owner, 2026-12-31). The backend refuses it too: `POST /chat/direct` from
  anyone but a Client is a 403, because a hidden button is not a guard.
- **Every staff member can read these threads** — on the web, from the same
  `GET /chat/conversations?direct=true` (staff get every direct thread, not only their own). Nothing about
  that is in this app: the office works on `master-web`.
- **The partner directory answers with nothing private** — no number, no address. It used to return both to
  anyone, signed in or not; that was taken out when the Inbox became its first caller (2026-12-31).

## A payment being checked is never asked for again (mandatory)

A manual bKash payment is not a payment yet (`docs/manual-bkash-payment.md`): the client sends the money,
gives the TrxID and a screenshot, and **the office confirms it before the due drops**. So between sending and
being confirmed, `dueAmount` is still the full amount and the order is still `confirmationStatus: PENDING` --
and anything that reads only those two asks for the money a second time. That is how one bill was paid twice
(owner's screenshot, 2026-12-31).

**Any screen that can ask for money asks `useLatestProof(purpose, orderId)` first** (`features/payment/hooks/`).
A proof that is `PENDING` means: show `<ProofStatusNote>`, and draw **no** pay button, no tip chips, no form.
A `REJECTED` one shows its reason **above** the way to pay again, so the next attempt can be right.

- It has to live in the card, not in the card's own `isPaying` state. A screen's state dies when the person
  leaves the chat and comes back; the payment does not.
- Never close the pay panel when the proof is sent (`onDone`) and leave the asking card behind it: that is the
  exact shape of the bug, and it is why `CompletionCard` and `DueOrderCard` pass no `onDone` at all.

## A partner markets their own profile

`features/profile-marketing/` is the partner's shop window (owner, 2026-12-31), shown as one card on their
own profile and on nobody else's -- a Client and a Specialist have no public page and the backend answers
them nothing.

- **The page itself is the website's**, `supeer.app/p/<username>`: open to anyone, no account, and it carries
  nothing private (no number, no address, no money). The app never draws that page; it only ever hands out
  a link to it.
- **The link is `supeer.app/r/<code>`**, not the profile address, so a press can be counted before the page
  is reached -- a link pasted into a WhatsApp group can be measured no other way. `GET /partner-page/me/link`
  makes the code the first time it is asked for and then keeps it forever, so a link already shared never dies.
- **Four numbers, four questions** (`GET /partner-page/me/stats?days=`): **clicked**, **opened it**,
  **read it** (stayed past 15 seconds) and **people** (different visitors). Clicks minus opens is who gave up.
  The preview fetchers of Facebook, WhatsApp and the rest, and a browser's prefetch, are counted as nobody.
- **Sharing is the phone's own sheet** (`Share.share`), which already carries Copy, WhatsApp and Messenger.
  No clipboard library was added for a button the sheet gives for free.
- **None of it touches who gets an order.** A click can be bought; the dispatch ranking is not for sale.
- Videos and the project showcase are the owner's phase 2 and are **not built**.

## A thread with one partner is the order chat without the order

`features/direct-chat/` is `app/chat/[id].tsx`: the header (back, their photo and name, the call), the
timeline and the message box — the same pieces, with no `OrderCard`, no `+` actions and no status, because
there is no order in it. `useDirectChat(conversationId)` is `useConversation` plus who the other side is and
marking the thread read on arrival.

- **The thread exists from the moment it is opened**: `POST /chat/direct { partnerId, serviceId? }`, before a
  word is said. On the backend it is a `ChatSession` like any other, told apart by `directPartnerId` holding
  that partner's user id; `''` is the client's own chat for a main service, the one orders are tabs inside, and
  the two never mix (`chat/category-chat.ts`).
- **The call is `scope: 'CHAT'`**, 1-to-1 like Support's. There is no "Join now" bar: a direct call is full
  with two, so there is nothing to join.
- **One call button, and it is the header's** (owner, 2026-12-31). `ChatComposer` turns into a call button
  when nothing is typed, which put a second one under the first in a chat whose header already carries it:
  the direct chat passes it no `onCall`, so its right-hand button is always **send**. The order chat and
  Support keep theirs — neither header has one.
- **Their name and photo open who they are**: `<PublicProfileSheet>`, the same sheet the order chat opens.
  A profile this viewer may not read says so in a line; it is never a skeleton that never finishes.

## An order is a chat, and the chat is the screen

`features/order-chat/` is the order's own screen (`app/order/[id].tsx`), built the way master-web builds it:

- **One hook, `useOrderChat(orderId)`**: the order (`GET /orders/:id`) and the conversation it is talked over in.
  The messages themselves are every chat's job — it hands the conversation and the order id to
  `useConversation`, above.
- **Two doors to the same conversation**, as on the web: a **client** gets or starts their own per-category one with
  `POST /chat/conversations { serviceId }`; a **partner, specialist or staff** opens the order's with
  `GET /chat/orders/:id/conversation`. Getting this wrong is why a client's chat read "no chat yet".
- An order is a **tab inside** that conversation: every read and every send carries `orderId`, or the message lands in
  General Chat.
- **The timeline**: the dark `OrderCard` (what was ordered, where, when, what is owed, how long they waited), then the
  messages with `DaySeparator` pills (আজ / গতকাল / the date). A `SYSTEM` message whose text parses as a call log
  (`call-log.ts`, ported from the web word for word) is a `CallLogBubble`, not text.
- **`ChatComposer`** is the one message box of every chat — the order's, the Inbox's thread and Support's — and
  it holds what the web's `OrderChatComposer` holds, in the order the owner's Figma puts them (2026-12-31):
  **one white pill** carrying attach on the left, the words, the microphone, and at its right end the round
  call (nothing typed) or send; the **`+`** (the chat's own actions) is the one button **outside** the pill,
  on its right. Attach and the `+` sat on the same side before, which is not the drawing. A chat with no
  actions (the Inbox thread) simply has no `+`: nothing disabled is drawn in its place.

## A message can be words, a photo or a voice (mandatory)

The kinds the web sends, sent and drawn the same way here, in the order chat and in Support alike. Adding a kind
means adding it to both bubbles, never to one.

- **A photo** waits in the box as a small thumbnail until it is sent, with whatever is typed as its caption:
  `onPickPhoto` puts it there, `onSendPhoto` uploads it to `POST /uploads/chat-image` and sends its path as an
  `IMAGE` message — master-web's own two steps. Every picture in this app is picked and uploaded through
  `lib/image-upload.ts` (`pickChatPhoto` for a chat, `pickImage` + `uploadImage` underneath).
- **A voice message** is recorded by `useVoiceRecorder()` (`hooks/`, expo-audio), which turns the box into
  `VoiceRecordBar`: bin, the running count, send. It is uploaded on its own to `POST /uploads/voice-message` and
  then sent as an `AUDIO` message whose `fileUrl` is the saved path **with its length after it** —
  `/uploads/voice-messages/<uuid>.m4a?d=12`. The length travels with the link because a player cannot always read
  a recording's own duration, and the backend accepts no other shape: `lib/voice-message.ts` is master-web's file
  word for word. Three minutes is the end; under a second is a slip of the finger and is thrown away.
- **`<VoiceMessagePlayer>`** (`components/ui/`) plays one wherever it sits — one player, both chats.
- **Tapping a photo opens it full screen**, pinched to zoom: `openImageViewer(path)` and `ImageViewerHost`
  (`components/ui/`, mounted once by the root layout), the web's single image viewer.
- **Only our own uploads are drawn.** Every bubble checks `isUploadPath(fileUrl, folder)` (`lib/media-url.ts`)
  before it shows a file, exactly as the web does; the backend accepts no other path either.
- The `+` is the home of every order action (price, arrival, complete, schedule change); each action arrives with
  its own panel.
- **Three things keep it live, and all three are needed** (owner, 2026-12-31; the app had none of them, which
  is why a request sent from the other side only showed up after leaving the order and coming back):
  1. **A room belongs to a connection.** A reconnect leaves every room behind and the server cannot put the
     socket back, so `useConversation` emits `joinConversation` again on every `connect` and re-reads the tab.
     (master-web never joins a room at all: it polls instead. Do not copy that here.)
  2. **An order's own news comes only as a `notification`.** An extra-cost request, a schedule change, an answer
     to one, a status move, an offer: the backend saves it and tells the people it concerns with that one event
     — no chat message, no event of its own. `useNotificationAlerts` therefore invalidates `queryKeys.orders.all`
     whenever the notification carries an `orderId`, and again on every reconnect. Every order key starts with
     `['orders']`, so that one line covers the order, its quotes, extra costs, schedule changes, status log and
     the lists, and react-query refetches only what is on screen.
  3. **The phone takes the connection away.** Android stops a backgrounded app's network and socket.io is never
     told, so `useSocketLifecycle()` (`hooks/`, mounted by `useAppBootstrap`) reconnects when the app becomes
     active again. A browser tab never needs this.
- **The socket is `/chat`, and it is the cookie that signs it in** (2026-12-30). Two things had the app's socket
  connected to nothing: the gateway lives on the **`/chat` namespace** (the root namespace accepts anyone and has
  no handlers, so `joinConversation` and `newMessage` went nowhere), and the handshake is authenticated by the
  session cookie. React Native keeps no cookie jar in JS, and its WebSocket does not carry one, so `lib/socket.ts`
  lets **polling** make the handshake — that request goes through the native stack, which does attach the cookie —
  and upgrades to websocket after. Never force `transports: ['websocket']` here.
- **The call button** sits where send does — the round one at the right end of the pill — and gives way to it:
  nothing typed, the button calls; type a word and it becomes send. Above the messages, `<OngoingCallBar scope="ORDER" scopeId={orderId} />` is the "Join now" bar
  for a call running in this order that this person is not in.

## Calls are WebRTC, and they need a development build

`features/calls/` is master-web's call system on a phone, against the same backend (`docs/calls.md`): the same
`call:*` socket events on the same `/chat` socket, the same scopes (order chat = group call, support = 1-to-1),
the same mesh. Read `docs/calls.md` before changing anything here.

- **`useCall()`** is the only way a screen touches calls: `startCall({ scope, scopeId })`, `joinCall`,
  `declineCall`, `hangUp`, `toggleMute`, `toggleCamera`. It gives back **the reason** something did not work
  instead of throwing, so the screen shows that line above its message box (a popup is for what no screen owns).
- **Mounted once**, in `app/_layout.tsx`: `<CallHost />`, which is `useCallSignals()` (the socket listener that
  makes the phone ring) plus `<CallOverlay />` (the card, above every screen and sheet). Never mount either again.
- **The pieces**: `call-engine.ts` the call this device is in, `call-mesh.ts` the WebRTC links and their repair,
  `call-media.ts` the microphone, camera and TURN list, `call-scopes.ts` which calls run where, `call-socket.ts`
  the one acknowledged request.
- **The phone rings** (owner, 2026-12-30): `call-ringtone.ts` plays the ring tone while a call comes in (and
  buzzes, `Vibration`) and the ringback while one goes out, through `expo-audio`. The two files are
  `assets/sounds/incoming-call.mp3` and `outgoing-call.mp3`, the 440/480 Hz pair every phone network uses, each a
  seamless loop. One hook, `useRingTone`, mounted with `CallOverlay`: a ring can never outlive the card that rang.
- **A missed group call is a popup**, as on the web: `toast` with a **Join** button (`onRingStop` in the engine),
  beside the chat's own "Join now" bar.
- **What the browser did and a phone does not**: react-native-webrtc plays the others' sound itself, so there is
  no `<audio>`, no "turn on sound", and no "who is speaking" meter (the Web Audio API it needed does not exist
  here).
- **It cannot run in Expo Go.** `react-native-webrtc` is native: after `npx expo prebuild`, the app has to be
  built and installed again (`npx expo run:android`). The microphone is asked for at the moment of the call
  (`PermissionsAndroid`), the camera only for a video call.

## Support is the same chat as the web's

`features/support/` is the member's own thread with the office — master-web's Support (`docs/calls.md`,
`components/super-app/support/`) on a phone, against the very same endpoints. The office side (the staff
directory, the support lock, the unread-per-list counts) stays on the web: this app is Client, Partner and
Specialist only.

- **The thread makes itself**: `POST /support-chat/me` the first time Support is opened (`useSupportThread`).
  Signed out, the screen says so and offers the login — the web's own "Log in to message us".
- **The endpoints**, all member-side: `GET/POST /support-chat/me`, `GET/POST /support-chat/threads/:id/messages`
  (oldest first, `limit` + `before` a page at a time), `POST .../read`, `GET .../read-state`. Nothing was added
  to the backend for the app.
- **Five kinds of message**, as the web sends them: TEXT, IMAGE (`/uploads/chat-image`), FILE — a PDF
  (`/uploads/chat-document`, picked with `expo-document-picker`), AUDIO — a voice message support recorded, played
  by `VoiceMessagePlayer` (`expo-audio`; its length rides in the link as `?d=12`), and CALL, which is the call's
  own history line and is drawn by the order chat's `CallLogBubble`. The app sends all four.
- **The message box is the order chat's `ChatComposer`**, unchanged: attach sends a photo with whatever is typed as
  its caption, the microphone records a voice message, the + opens "Send a file" (photo or PDF), and the call
  button calls Support.
- **Calling Support is 1-to-1** — `startCall({ scope: 'SUPPORT', scopeId: threadId })`. With a running order it
  first asks *"Do you want to talk about an order?"* (`SupportCallGate`, owner 2026-12-07): yes opens the order
  list, no calls Support.
- **What Support calls itself** is `useSupportIdentity()`: only the picture, head and sub-head an admin wrote in
  Settings > Support, in both languages. The company profile never stands in for it, and an empty field is a
  **skeleton**.
- **Live**: the backend's `supportNotification` on the `/chat` socket. `useSupportAlerts()` (mounted once in
  `useAppBootstrap`) refreshes the thread and raises the phone's own notification — unless that thread is the
  screen in front of the person (`support-open.ts`), as the web keeps the same flag.
- **The way in is the pinned row above the services** (`SupportChatRow`, owner 2026-12-31), where master-web
  pins it at the top of that same list (`ServiceList`): the picture, head and sub-head Support calls itself,
  what was said last, when, and the unread count. It sits **outside the search and the chips**, so it is on
  top whatever is being filtered, and a **guest sees it too** — what Support calls itself comes from the
  company profile, which is open to everyone, and the login is asked for at the message they try to write.
  The profile keeps its row as well (`SupportEntryButton`), where the web keeps the rail's Support icon.

## Paying at the end of a job

The client's completion card (`order-chat/components/cards/CompletionCard.tsx`) is master-web's, with three
rules written down after the owner could not leave a tip (2026-12-31):

- **The tip stays on screen while they pay.** It used to be swapped out for the ways to pay, so pressing
  Accept & Pay took the tip away with no way back. It now sits above the payment panel and can be changed
  right up to the send, as the web's does — and there is a **Back** out of the panel.
- **A tip goes by bKash Send Money, not by the gateway.** `/payment-gateway/orders/:id/start` books every
  order payment as an **advance**, and an advance may never be more than the due (`advance-rules.ts`), so
  due + tip is answered with *"The amount cannot be more than what is due"* — and even a tip-free payment
  through it records no tip at all. The office's bKash route takes the bill and the tip as two figures and
  settles both, so `PaymentMethods` is told `gatewayOffReason` when a tip is set and offers that one way.
  **This is a gap in the backend, and master-web has it too**: when the gateway learns a completion of its
  own, drop the reason and this paragraph.
- **Nothing left to pay is still accepted, not disabled.** A fully prepaid order owes ৳0 and a bKash send
  money is at least ৳1, so the button reads **"Accept — already paid"** and closes the order
  (`useAcceptNothingDue`). Behind `/orders/:id/pay-online` is a **simulator that approves any charge without
  taking money** (`order-completion/payment-gateway.ts`), so it is called with ৳0 and nothing else, ever.

## A video plays inside the app

An admin's showcase video (How it works, and each client story) is a card with the video's own picture and
a play mark; the tap turns that card into the player (`company/components/sections/VideoCard.tsx`, owner
2026-12-31). It used to open the phone's browser, which is where it stopped being our app.

- **`react-native-webview`, not `expo-video`.** Every link the admin has written is a **YouTube page**, and
  a video player cannot be handed a page. `lib/video-url.ts` (master-web's `company-showcase.ts` helpers,
  ported word for word) reads the id and gives the view the privacy embed with `playsinline`; any other
  link is treated as a file and played by an HTML5 `<video>` in the same view. The link is escaped before
  it goes into that HTML.
- **The embed is written into a page of ours with a `baseUrl`**, never loaded as an address of its own.
  A WebView pointed straight at the embed has no origin to send, and YouTube answers *"Video player
  configuration error, Error 153"* instead of the film — seen on the emulator before the fix. The page is
  served from `https://supeer.app` and the embed carries the same `origin`.
- **It is a native module**: after pulling this, the app has to be **built again**
  (`npx expo run:android`) — Metro alone is not enough.
- **One card plays at a time**, as on the web (`lib/single-playback` there): starting another puts the
  first back to its picture, which is also how its player is torn down.

## A held job's follow-up is the worker's own

A running order on hold carries a **follow-up** with the client -- a day and a window to talk to them again.
It is set when the order is put on hold (`StatusChangeSheet`), and from 2027-01-01 it can also be **moved**
afterwards, from the + menu, exactly as master-web's `FollowUpPicker` moves it.

- **`isRunningHold(order)`** (`features/order-chat/follow-up.ts`) is the one test: accepted or in progress,
  **and** held. A *pending* held order is staff's Unassigned hold, it has no partner on it, and the app never
  offers to move it -- that one belongs to `/order-assignment/:id/follow-up`, which is the office's route.
- **It is not a request.** `PATCH /orders/:id/follow-up` changes it there and then. Missing a follow-up costs
  the worker ranking and hands the order to a counselor, so the time is theirs to move, not something to ask
  the office for.
- **One picker, not two.** `FollowUpSheet` takes the same `ScheduleRow` + `useScheduleStore` day-and-window
  picker the hold form uses, on its own key. A second picker for the same question would be two things to keep
  in step.
- Dates in it are Dhaka days (`dhakaDay`), because a window at 10 PM UTC is already tomorrow there.

## Taking a job says what else is booked for that hour

Before a worker accepts an offer, the card says how many of their **other running jobs** are booked for the
same day and the same window (`sameSlotCount` in `features/orders/orders.types.ts`, master-web's
`sameSlotOrders`).

- **It warns and never blocks.** A team can take several at once; the point is that each one still has to be
  reached on time, or all of them count as late.
- It counts only jobs that are already theirs (`ACCEPTED` / `IN_PROGRESS`) -- never another open offer, never
  a finished one, and never the order being looked at.
- It costs no request: the orders list is fetched unfiltered and the chips filter it in `ordersService.list`,
  so `useMyOrders()` in the offer card reads the very cache entry the list already holds.

## The worker's costs are followed to the end (mandatory)

Parts and other costs are **written** in the Work Complete, Revision Done or Cancel form and nowhere else
(owner, 2026-12-17). What the app was missing until 2027-01-01 was everything *after* that: a partner sent
costs and never learned whether the office allowed them, and a specialist's costs stopped dead at the partner,
who had no way to pass them on. That is the partner's own money -- income is bill - **approved** parts -
commission + tip -- so `features/order-chat/` now carries the whole chain, as master-web does.

- **`ExpenseClaimsCard`** sits in the order chat for a **Partner and a Specialist, never a Client**: what a
  worker spent is between them and the office. It shows each claim's state, its costs, and once approved what
  was actually allowed and what that did to the commission, with every step of who did what.
- **The card only follows; it never writes new costs.** A completed order offers no way to add them here.
- **One move per role, and only when it is theirs.** `claimWaitingFor(claims, role)` is the single place that
  decides: a partner answers `PARTNER_REVIEW`, a specialist answers `RETURNED_TO_SPECIALIST`, and a claim with
  an admin (`PENDING`) is nobody's to answer. The button appears only for the claim that is waiting.
- **Partner → `ReviewCostsSheet`**: raise or lower any amount, then **Accept and send to an admin**, or
  **Send back to the specialist** -- which is drawn only when the claim really came from one
  (`isFromSpecialist`), because otherwise there is nobody to send it back to.
- **Specialist → `FixCostsSheet`**: their own amounts filled in again with the partner's note, back to the
  partner once corrected.
- **Approving is an admin's move and is not in this app**, not behind a flag and not as a type that lists it.
- **A cancelled order's costs are measured against `cancelPaidAmount`**, the cash the client actually paid --
  the commission was taken on that -- never against `totalPrice`, which is 0 on a custom order cancelled
  before its price was ever set.

## Every popup is one toaster

`lib/toast.ts` is master-web's `toast(...)` on a phone, drawn by `<ToastHost />`, mounted once in
`app/_layout.tsx` (owner's rule: bottom of the screen, brand colours, `BrandToaster`).

- `toast.success('…')`, `toast.error('…')`, `toast.info`, `toast.warning`, `toast.show` — or an object with a
  `lead`, a quiet `body`, `values` for the `{name}` places in them, a `duration`, and an `action` (the **Join** of
  a missed call). Never build a popup of your own, and never mount a second host.
- The sentence is **English in the code**, as everywhere; `ToastHost` translates it and then puts the data into
  its `{name}` places, so a name or a title never has to be translated.
- The status colour is said **once, by the 18px mark** (`ToastMark`, drawn as SVG — master-web's own exception):
  no tinted panel, no coloured text.
- A popup is for what no screen owns (a missed call, a background failure). Something a screen is doing — a photo
  that would not send, a call that was refused — still shows as the line above that screen's message box.

## Waiting looks the same as on the web

Three steps, master-web's own (`components/ui/BrandLoader.tsx`, `Skeleton.tsx`):

- **`<Skeleton>`** for anything data-shaped — a list, a card, a picture. Never an old default picture or wording.
- **`<BrandLoader>` / `<LoadingState label>`** (`components/ui/BrandLoader.tsx`) where a whole area waits: the
  supeer heart in two pieces, the pink one parting and snapping back while the heart beats. It is the web's mark,
  the same paths and the same 1.6s keyframes, drawn with `react-native-svg` and run by reanimated. The web's soft
  shadow behind the pink piece is left out: react-native-svg has no SVG filters.
- **`ActivityIndicator`** only for a small wait inside a control — a button, a field's tick.

This is the one animation besides the tab bar, and the owner named it (2026-12-30).

## Pull to refresh, everywhere (mandatory)

Every screen that shows data the server owns can be pulled down to reload it — a list, a detail page, a panel.
No screen is a dead end that needs the app restarted.

- One component: `<Refreshable onRefresh={…}>` (`components/layout/Refreshable.tsx`) for a scrolling screen, and
  `refreshControl={useRefresh(…)}` for a `FlashList`. Never build a `RefreshControl` by hand.
- The spinner is the brand green (`colors.primary`); nothing else is tinted.
- `onRefresh` refetches that screen's queries and resolves when they are done, so the spinner tells the truth.

## Animation only where the owner asked (mandatory)

The app does **not** animate by default (owner, 2026-12-30). A screen, a card, a section or a list appears
at once. Do not add an entrance, a stagger, a spring or a transition anywhere, however small, unless the
owner names that place.

What moves today:

- **Moving between tabs**: the new tab's body fades in (`<TabScreen>`, `components/layout/TabScreen.tsx`)
  and the chosen tab's pill fades in behind it.
- **Join Now steps aside for the search** (`components/layout/BrandHeader.tsx`, owner 2026-12-31): focusing the
  search pill slides the button out to the right and grows the pill into its place (`FadeOutRight` +
  `LinearTransition`); letting the field go brings it back. It never animates on first draw.
- **The left drawer slides in** (`<SideDrawer>`, `components/ui/SideDrawer.tsx`, owner 2026-12-31): the menu mark
  on the header opens the company's profile from the left edge, as master-web's sidebar does. The panel slides,
  the dim fades with it, and the modal stays mounted until the slide back out has finished.

**The marks are the owner's own** (2026-12-31): `assets/icons/tab/*.svg`, a pair per tab — the outline for a
tab at rest, the solid one for the tab being looked at. Metro has no SVG loader, so each drawing is ported by
hand into `features/navigation/tab-icon-art.ts` and drawn by `<TabIcon>`; the colour is the bar's ink or muted,
never the file's. **Wallet has no drawing yet** and keeps the library's icon until the owner adds
`wallet.svg` / `wallet-fill.svg` — the one place to change is `TabIcon`.

- **Reading a long list hides what is not being read** (`CollapsingChrome`,
  `components/layout/CollapsingChrome.tsx`, owner 2026-12-31). Scrolling up rolls the band at the top of the
  tab — the search, the kind tabs, the filter chips — away with the finger, and takes the tab bar down with
  it; scrolling back down brings both in, by as much as the finger moved. There is no threshold and nothing
  springs: the band's height follows the scroll, so the list only ever gains the space the band gives up.
  The top of a list always shows the band again, and so does arriving at a tab.

  A screen joins in with two lines — wrap its header and filters in `<CollapsingChrome>`, and spread
  `useChromeScroll()` onto the list or `<Refreshable>` that scrolls under it. `ChromeProvider` is mounted
  once around the tabs (`app/(tabs)/_layout.tsx`), which is how `AppTabBar` moves with a band it does not own.
  Services, Orders, Inbox and Wallet do this today. The handler is a plain one on purpose: `FlashList` is not
  an animated component, so a worklet scroll handler would quietly do nothing on it.

**The word under a tab mark is `variant="tab"`** (owner's Figma, 2026-12-31): Google Sans Bold 14, an 18px line
box, no letter spacing. Both states wear it and only the colour changes (ink when open, muted at rest) — a weight
that changes with the state would change the face as well, which is the bug the chips had.

**The screen fades into the canvas under the bar** (owner, 2026-12-31): a soft scrim sits behind it,
`gradients.canvasFade` going from nothing to the canvas over the bar's height plus 28px, so a row scrolling under
the bar goes quiet instead of being cut in half by it. It takes no touches and it fades out with the bar.

**The picked tab's pill is concentric with the bar** (owner, 2026-12-31): 8px of air on all four sides, so the
inner curve runs parallel to the outer one instead of thick on one side and thin on another. The numbers hold
each other up — bar 68px tall, corner 34; border 1 + padding 8 = 9; the pill is a stadium 50px tall, so its own
corner is 25, which is 34 − 9. Change the bar's height or its padding and the pill follows by itself, as long as
both stay `rounded-full`. The tabs share the width evenly (`flex-1`), which is what keeps the first tab's pill
the same 8px from the end of the bar as from its top.

The tab bar itself is **solid white** (owner, 2026-12-30). It was frosted glass; a list scrolling under it showed
through and its own labels could not be read. It does not move, and nothing shows through it.

When animation is wanted somewhere new, the owner says where; it is added there and written down here.
`react-native-reanimated` only — no `Animated` from react-native, no third-party animation library.

## The header is the same on every tab (mandatory)

`<BrandHeader>` is the menu mark, the search pill, and the one action on the right (Join Now for a guest,
their photo once they are in). Services, Orders and Inbox all wear it; only the search placeholder differs
(owner, 2026-12-31).

**Signed in, there is a fourth thing: the bell**, between the search and their photo, on **every** tab
(owner, 2026-12-31). The news was the Inbox tab until that tab became the chats, so the bell is where people
reach it now — with its unread count, opening `app/notifications.tsx`. A guest has no news waiting, so they
see Join Now there and no bell. Nothing else goes in this band: a screen that wants another way in puts it
in its own body.

## The + stands clear of the tab bar

The round + (`<Fab>`) sits **40px above the tab bar** on every tab screen (owner, 2026-12-31). It measures from
`useTabBarTop()` (`components/layout/tab-bar-metrics.ts`) — the bar's own height plus the phone's gesture bar —
so the gap is the same on every phone.

It used to be handed `TAB_BAR_SPACE`, which is a *list's* bottom padding, not where the bar is; on a phone with a
tall gesture bar that left the + touching the bar. Anything else that has to stand clear of the bar measures from
`useTabBarTop()` too, never from `TAB_BAR_SPACE`.

## A list of rows is one block with rounded ends

The shape the owner drew (frames, 2026-12-31). It is **one shape for every list of cards** — the services,
the Inbox's own threads and the partner directory all wear it, from `components/ui/stacked-rows.ts`
(`ROW_GUTTER`, `ROW_GAP`, `stackedCorners`, `placeInStack`). Never write the numbers again:

- The stack keeps **10px** of canvas down each side, and the rows sit **2px** apart — close enough to read
  as one block, far enough that each row is its own card.
- A row is **92px** tall, white, with **10px** of air down both sides and **14px** between the picture and
  the words. Nothing in it wraps: every line is `numberOfLines={1}`, so a long name never changes the height.
- **Only the two ends of the stack are round**: the first row rounds its top corners at 16px, the last its
  bottom, and every corner facing another row is 4px. `ServiceRow`'s `place` prop says which, and the list
  decides it (`placeInStack`), never the row.
- The waiting skeleton is the same stack at the same sizes, so nothing shifts when the rows land.
- **A band directly above a stack keeps 12px of canvas under it** (`pb-3`). On the Inbox the tab track sits
  straight on the list with no chips in between, and the two read as one block without it (`InboxTabs`,
  owner 2026-12-31).
- **The `SegmentedTabs` track keeps the same 10px gutter as the stack** (`mx-2.5`), so the track and the
  cards under it share one edge instead of stepping in and out.
- **Prefer a class on Tailwind's own scale** (`pb-3`, `mx-2.5`) to a new arbitrary one (`pb-[12px]`) when
  the value is on the scale anyway: NativeWind builds its stylesheet from what it finds in the source, and
  a brand-new arbitrary utility can need Metro restarted before it draws at all — a change that silently
  does nothing on the phone.

## One notification mark

The bell is **solid** — the dome with its small clapper, `Notification01Icon` filled — and it is drawn from
one place, `<NotificationBell>` (`components/ui/NotificationBell.tsx`, owner's screen 2026-12-31). Never the
outline, and never `Notification03Icon` (the bell with the oval base) that the header used to carry.
Anywhere that means "news" uses that component, so the mark is the same wherever it appears.

## The tab bar

One list (`features/navigation/tabs.ts`): **Services · Orders · Inbox · Wallet · Shop**. **Shop looks like
every other tab** — the same mark, the same word, the same pill when it is open (owner, 2027-01-01). The
marketplace is not built, and that is said by the screen it opens (`MarketplaceSoonScreen`, "Coming soon"),
never by a faded mark on the bar: a greyed-out tab beside four sharp ones reads as broken, not as "later".
Nobody sees all five — two of them belong to one side. The person's own profile is
not a tab: it is their photo at the top right of the header, where a guest sees **Join Now**, the same place the
web's rail keeps it.

**Services is not a worker's tab** (owner, 2026-12-30). A Partner and a Specialist have nothing to buy here, so
`hiddenFor` leaves it out of their bar and the route sends them to Orders, which is their day's work.

**Wallet is a Partner's tab, and nobody else's** (owner, 2026-12-30). It is the worker's own money — balance,
withdrawing, the due, the earnings — so `onlyFor: ['PARTNER']` keeps it out of a Client's bar and a guest's too;
a Client's payments stay where they are, in the profile. So a guest and a Client get four tabs, a Partner four,
a Specialist three. That is the whole of the per-role difference: one list in `tabs.ts`, never a second route tree.

## A worker books for their own client

A Partner or a Specialist has a `+` on the Orders tab, where a Client has one on the catalog
(`can(role, 'order.bookForClient')`). It opens `order/for-client`, the form in
`features/order-placement/components/partner/`: who it is for (the number alone is enough — a number
the backend has never seen becomes a client account), the work typed by hand, the place and the day,
and one optional price. It posts `/order-placement/partner/custom`, the web's own route: the order is
theirs at once and is offered to nobody else, and a specialist's goes to the partner they work for with
the specialist already on it. Left without a price, it waits for the one sent in the chat after the visit.

There is **no client lookup** here, unlike the office's form: a worker must not read other people's
names and addresses, and the backend gives them no route to.

## Three roles, and nothing else (mandatory)

This app is for **Client, Partner and Specialist**, and for a guest browsing before they are any of them. It is
for nobody else (owner, 2026-12-30). Admin, manager, counselor and support staff work on `master-web`, and their
screens, their endpoints and their permissions **never come into this codebase** — not "for later", not behind a
flag, not as a type that lists them.

- A `Role` in this app is one of those three (`src/types/role.types.ts`), and `permissions.ts` has one row each.
- Never add a screen, a service call, a panel or a branch whose only reader would be an office role. If an order
  needs an admin to approve it, the app **asks** (a status request) and the web approves — that is the whole of
  the office's place here.
- Never add anything none of the three can reach either: code no screen opens is dead code, and the rule above
  about dead code applies to a whole feature as much as to a line.
- Work that belongs to a fourth role is not scope to be carried: say it belongs on the web, and leave it there.

## One UI, three roles — never three route trees

There is **no** `(client)`, `(partner)`, `(specialist)` folder, and there never will be. Three copies of a tab
means three copies of every screen behind it, and on a phone the whole app is one JS bundle, so the copies make
the app bigger and slower, not faster.

- Which buttons a role sees: `can(role, 'order.place')` from `src/lib/permissions.ts`.
- A part of a screen that genuinely differs per role: `<RoleView partner={…} fallback={…} />`. Use it sparingly —
  if two roles share 80% of a panel, that panel is one component with a permission check inside. Today it is used
  once: the first tab is the catalog for a guest and a Client, and the day's work for a Partner or Specialist.

## Two languages

English is what you write in the code: the English sentence **is** the key. `const t = useT();` then `{t('Log out')}`.
The Bangla line goes in `src/lib/i18n/messages/bn.json`, keyed by that same sentence. Bangla is everyday mixed
Bangla, the way people speak. Numbers, prices and dates use `en-GB` in both languages (`src/lib/format.ts`).

## The bell sits on the Inbox's header

`features/notifications/` is the person's own news, the same endpoints the web's bell uses — nothing was added to
the backend for it:

- **`GET /notifications`** a page at a time (`before` = the createdAt of the last one shown), with `unreadCount`
  beside the items; `unread-count`, `:id/read`, `read-all` and `order/:orderId/read` are the rest.
- **One hook per job** (`hooks/useNotifications.ts`): `useNotificationUnread()` for the count on the bell,
  `useNotificationFeed()` for the list and its two read buttons, `useReadOrderNotifications()` for the order screen.
- **The two counts are different things** (owner, 2026-12-31). The **bell** on the Inbox's header counts the
  news; the **Inbox tab's own corner** counts messages nobody has read (`tabs.ts` marks it `badge: 'messages'`,
  summed from the person's threads). Opening an order reads every notification about it (`useOrderChat`), and
  opening a thread reads that thread, so neither count ever includes what is on the screen.
- **The list is a pushed screen, not a tab**: `app/notifications.tsx`, with a back arrow and no
  `CollapsingChrome` — the band that rolls away belongs to a tab.
- **Live, while the app is open**: `useNotificationAlerts()` listens for the backend's `notification` socket event,
  refreshes the count and the list, and shows it as **the phone's own notification** (`trigger: null`) rather than a
  popup of our own — so the banner, the sound and the tap that opens the order are the same whether the app was
  open or closed. The backend deliberately sends no push to an app it can see is open, so this is the app's job.
- **A tap goes where the news is about**: `data.route` (`/order/<id>`), handled once in `useNotificationTaps()`,
  which also catches the notification that launched the app from cold.

## Push notifications are FCM, direct

`expo-notifications` gets the **native device token** (`getDevicePushTokenAsync()` in `features/notifications/push.ts`),
and the backend sends to **FCM v1** itself — there is no Expo push service in the middle.

Still to be done by the owner, outside the code:

1. Create the Firebase project, download **`google-services.json`**, put it in this folder, and add
   `"googleServicesFile": "./google-services.json"` under `android` in `app.json`.
2. Give the backend the FCM service-account key and build the `POST /notifications/devices` endpoint
   (the app already calls it) and the sender.
3. Push needs a **development build**: Expo Go cannot receive it.

## Before you say done

```bash
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform android --output-dir /tmp/export-check   # it has to bundle
```
