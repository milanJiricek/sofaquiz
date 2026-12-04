# Sofa Quiz – Cast Web Receiver

Static page that Google Cast launches on the TV. The phone (sender) opens it through the
App ID and sends it JSON messages on the `urn:x-cast:cz.majlant.quiz` namespace.

No build step: plain HTML, CSS and ES modules served by GitHub Pages.

## Structure

```
receiver/
├── index.html               static DOM; JS only toggles attributes
├── styles.css               design tokens + responsive layout (no fixed pixels)
└── js/
    ├── main.js              composition root, picks the transport
    ├── config.js            namespace, default language
    ├── protocol.js          message validation → normalized messages
    ├── app.js               behaviour: messages → view + language
    ├── view.js              DOM rendering, re-renders on language change
    ├── i18n.js              translations (en, cs)
    ├── qr.js                QR code → <svg> (qrcode-generator)
    ├── cast-adapter.js      Cast Application Framework wiring
    └── standalone-adapter.js  URL-hash fallback for plain browsers
```

Data flow: transport adapter → `ReceiverApp.handleMessage(raw)` → `parseMessage` →
`ReceiverView` / `I18n`. The view keeps the last screen, so switching the language simply
re-renders it.

## Deployment (GitHub Pages)

1. Settings → Pages → Build and deployment → Source: **Deploy from a branch**,
   branch `main`, folder `/ (root)`.
2. The page is then served at `https://milanjiricek.github.io/sofaquiz/receiver/`.
3. Enter this address in the Cast SDK Developer Console as the **Receiver Application URL**.

## Message protocol

Every message is a JSON object with a `type`. An optional `lang` field (`en` or `cs`,
default `en`) switches the receiver's UI language and is accepted on any message.

| `type`  | fields                     | effect on the TV                     |
|---------|----------------------------|--------------------------------------|
| `lobby` | `code`, `joinUrl` (opt.)   | QR code of joinUrl + large game code |
| `text`  | `text`                     | shows the text                       |
| `lang`  | `lang`                     | only switches the UI language        |

Example:

```json
{ "type": "lobby", "code": "ABC123", "joinUrl": "https://sofaquiz.app/join/ABC123", "lang": "cs" }
```

Invalid messages are rejected by `protocol.js` and reported in the debug footer.

## Sending test messages

Google's Cast Command and Control tool can launch the receiver (with its App ID from the Cast
Developer Console) but it cannot send messages on a custom namespace. Use the test sender in this repo instead:
`https://milanjiricek.github.io/sofaquiz/sender/#appId=<App ID>` (Chrome only, the Cast Web
Sender SDK needs HTTPS). It launches the receiver through the Cast icon, has presets for every
message type and logs what the receiver sends back.

## Local preview

ES modules do not load from `file://`, so serve the folder:

```
cd receiver && python3 -m http.server 8080
```

Then open `http://localhost:8080/#c=ABC123&j=https://sofaquiz.app/join/ABC123&l=cs`.
The status line reads "Outside Cast"; the hash drives the lobby (`c` code, `j` join URL,
`l` language) and reacts to changes live.

## Debugging on a device

- The device must be registered in the console (Devices → Add New Device); after adding it,
  wait up to 15 minutes and reboot the device.
- Chrome DevTools: `chrome://inspect` on the same network, the receiver shows up as a Remote Target.
- The last event is printed in the page footer and in the console with the `[SofaQuiz]` prefix.
