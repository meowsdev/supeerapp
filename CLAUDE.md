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
- Text is drawn by `<AppText variant="…">`, never a bare `<Text>` with a font size. The scale is the
  `type-*` utilities in `global.css`.
- Every border is 1px (`hairline`, or `border`), gradient ones too. Never 2px.
- Gradients run corner to corner, yellow top-left → blue bottom-right. `<Button>` and `<GradientBorder>` already
  do it; do not hand-roll one.
- **A picked thing wears `<SoftTint>`, never a flat wash.** It is master-web's `chip-soft` / `chip-soft-warm`: the
  airy brand tint over white, for a selected chip, the chosen tab's pill, a picked day or time window, a section's
  icon square. `bg-brand-pink/15` and friends are not it — a hand-mixed opacity of one accent is off-brand.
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

## An order is a chat, and the chat is the screen

`features/order-chat/` is the order's own screen (`app/order/[id].tsx`), built the way master-web builds it:

- **One hook, `useOrderChat(orderId)`**: the order (`GET /orders/:id`), the conversation it is talked over in, that
  order's messages oldest-first, and the socket (`joinConversation` / `newMessage`) that keeps them live while the
  screen is open.
- **Two doors to the same conversation**, as on the web: a **client** gets or starts their own per-category one with
  `POST /chat/conversations { serviceId }`; a **partner, specialist or staff** opens the order's with
  `GET /chat/orders/:id/conversation`. Getting this wrong is why a client's chat read "no chat yet".
- An order is a **tab inside** that conversation: every read and every send carries `orderId`, or the message lands in
  General Chat.
- **The timeline**: the dark `OrderCard` (what was ordered, where, when, what is owed, how long they waited), then the
  messages with `DaySeparator` pills (আজ / গতকাল / the date). A `SYSTEM` message whose text parses as a call log
  (`call-log.ts`, ported from the web word for word) is a `CallLogBubble`, not text.
- **`ChatComposer`** sends text and a **photo**: the paperclip picks one from the library and `useOrderChat`'s
  `sendImage` uploads it to `POST /uploads/chat-image`, then sends its path as an `IMAGE` message with whatever was
  typed as the caption — master-web's own two steps. Picking and uploading any picture in this app goes through
  `lib/image-upload.ts` (`pickImage` + `uploadImage`); the profile photo and the payment screenshot use it too.
  The `+` is the home of every order action (price, arrival, complete, schedule change); each action arrives with
  its own panel, and until then the + is quiet.
- **The socket is `/chat`, and it is the cookie that signs it in** (2026-12-30). Two things had the app's socket
  connected to nothing: the gateway lives on the **`/chat` namespace** (the root namespace accepts anyone and has
  no handlers, so `joinConversation` and `newMessage` went nowhere), and the handshake is authenticated by the
  session cookie. React Native keeps no cookie jar in JS, and its WebSocket does not carry one, so `lib/socket.ts`
  lets **polling** make the handshake — that request goes through the native stack, which does attach the cookie —
  and upgrades to websocket after. Never force `transports: ['websocket']` here.
- **The call button** sits where send does and gives way to it: nothing typed, the button calls; type a word and
  it becomes send. Above the messages, `<OngoingCallBar scope="ORDER" scopeId={orderId} />` is the "Join now" bar
  for a call running in this order that this person is not in.

## Calls are WebRTC, and they need a development build

`features/calls/` is master-web's call system on a phone, against the same backend (`docs/calls.md`): the same
`call:*` socket events on the same `/chat` socket, the same scopes (order chat = group call, support = 1-to-1),
the same mesh. Read `docs/calls.md` before changing anything here.

- **`useCall()`** is the only way a screen touches calls: `startCall({ scope, scopeId })`, `joinCall`,
  `declineCall`, `hangUp`, `toggleMute`, `toggleCamera`. It gives back **the reason** something did not work
  instead of throwing — the app has no toast, so the screen shows the line itself.
- **Mounted once**, in `app/_layout.tsx`: `<CallHost />`, which is `useCallSignals()` (the socket listener that
  makes the phone ring) plus `<CallOverlay />` (the card, above every screen and sheet). Never mount either again.
- **The pieces**: `call-engine.ts` the call this device is in, `call-mesh.ts` the WebRTC links and their repair,
  `call-media.ts` the microphone, camera and TURN list, `call-scopes.ts` which calls run where, `call-socket.ts`
  the one acknowledged request.
- **What the browser did and a phone does not**: react-native-webrtc plays the others' sound itself, so there is
  no `<audio>`, no "turn on sound", and no "who is speaking" meter (the Web Audio API it needed does not exist
  here). A ringing call **buzzes** (`Vibration`) instead of playing a tone, and a missed group call is offered
  again by the chat's "Join now" bar rather than a toast.
- **It cannot run in Expo Go.** `react-native-webrtc` is native: after `npx expo prebuild`, the app has to be
  built and installed again (`npx expo run:android`). The microphone is asked for at the moment of the call
  (`PermissionsAndroid`), the camera only for a video call.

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

The two places that do move today:

- **Moving between tabs**: the new tab's body fades in (`<TabScreen>`, `components/layout/TabScreen.tsx`)
  and the chosen tab's pill fades in behind it.
- **The tab bar itself**: frosted glass (`expo-blur`, light tint over `bg-white/55`), so what scrolls under
  it shows through.

When animation is wanted somewhere new, the owner says where; it is added there and written down here.
`react-native-reanimated` only — no `Animated` from react-native, no third-party animation library.

## The tab bar

Four tabs, the same for a guest and for all three roles (`features/navigation/tabs.ts`):
**Services · Orders · Inbox · Shop** (Shop is faded: the marketplace is not built yet). The person's own profile
is not a tab — it is their photo at the top right of the services screen, where a guest sees **Join Now**, the
same place the web's rail keeps it.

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

## The bell is the Inbox tab

`features/notifications/` is the person's own news, the same endpoints the web's bell uses — nothing was added to
the backend for it:

- **`GET /notifications`** a page at a time (`before` = the createdAt of the last one shown), with `unreadCount`
  beside the items; `unread-count`, `:id/read`, `read-all` and `order/:orderId/read` are the rest.
- **One hook per job** (`hooks/useNotifications.ts`): `useNotificationUnread()` for the two counts on screen,
  `useNotificationFeed()` for the list and its two read buttons, `useReadOrderNotifications()` for the order screen.
- **The count is in two places and read from one**: the Inbox tab's corner (`tabs.ts` marks which tab carries it)
  and the header bell, both `<UnreadBadge>`. Opening an order reads every notification about it (`useOrderChat`),
  so the bell never counts news the person is looking at.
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
