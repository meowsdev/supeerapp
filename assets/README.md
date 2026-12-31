# assets — where every picture and sound lives

Four folders, and a file belongs to exactly one of them. The folder says **what the file is for**, so a new
picture has one obvious home and nothing ever sits "here for now".

```
assets/
  app-icon/     what the phone and the browser show outside the app — only app.json reads these
  brand/        the supeer marks the app itself draws
  icons/tab/    the owner's drawn icons, as the SVG files they came in
  sounds/       what the app plays
```

## app-icon/ — the app's own face

Every file here is named in `app.json`, and nowhere else. Changing one needs
`npx expo prebuild` before the phone shows it.

| File | Where it shows | Named in |
|---|---|---|
| `icon.png` | the launcher icon (iOS, and the base everywhere) | `expo.icon` |
| `adaptive-foreground.png` | Android adaptive icon, the heart on top | `android.adaptiveIcon.foregroundImage` |
| `adaptive-background.png` | Android adaptive icon, the plate under it | `android.adaptiveIcon.backgroundImage` |
| `adaptive-monochrome.png` | Android themed icon, one colour | `android.adaptiveIcon.monochromeImage` |
| `splash.png` | the mark on the opening screen | `expo-splash-screen` plugin |
| `favicon.png` | the browser tab, for the web build | `web.favicon` |

The splash still opens on **white** (`expo-splash-screen` → `backgroundColor`), while the app's own
background is `#EEF0F9`. Changing it is a native rebuild.

## brand/ — the marks the app draws

| File | Used by |
|---|---|
| `menu-logo.svg` | the source of `components/ui/MenuLogo.tsx` (ported to paths by hand) |
| `heart.png` | the supeer heart as a picture, when something needs a bitmap |

## icons/tab/ — the owner's tab marks

A **pair per tab**, named after the tab: `services`, `orders`, `inbox`, `shop` — the plain file is the
outline (a tab at rest), `-fill` is the solid one (the tab being looked at). `wallet.svg` /
`wallet-fill.svg` are missing, so Wallet still wears a library icon.

Metro has **no SVG loader**: these files are the *source*, ported by hand into
`features/navigation/tab-icon-art.ts` and drawn by `<TabIcon>`. Add a drawing here **and** there, or the
app will not see it.

Every other icon in the app comes from **Hugeicons** (`@hugeicons/core-free-icons`), never from a file.
Do not put an icon here that Hugeicons already has.

## sounds/

`incoming-call.mp3` and `outgoing-call.mp3`: the 440/480 Hz pair every phone network uses, each a seamless
loop, played by `features/calls/call-ringtone.ts`.

## Adding a file

1. Put it in the folder that says what it is for, with a name that says what it is (`wallet-fill.svg`,
   not `icon2.svg`).
2. Load it by `require('@/assets/…')`, or name it in `app.json` if the phone shows it.
3. A file nothing loads does not belong here. Expo's starter pictures were removed on 2026-12-31 for
   exactly that reason.
