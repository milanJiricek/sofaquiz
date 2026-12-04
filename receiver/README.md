# Sofa Quiz – Cast Web Receiver

Static page that Google Cast launches on the TV. The phone (sender) opens it through the
App ID and sends it JSON messages on the `urn:x-cast:cz.majlant.quiz` namespace.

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
| `lobby` | `code`, `joinUrl` (opt.)   | large game code + QR code of joinUrl |
| `text`  | `text`                     | shows the text                       |
| `lang`  | `lang`                     | only switches the UI language        |

Example for the Cast Command and Control tool (namespace above, type JSON):

```json
{ "type": "lobby", "code": "ABC123", "joinUrl": "https://sofaquiz.app/join/ABC123", "lang": "cs" }
```

## Testing without Cast

The page also opens in a regular browser; the game code and language are passed in the hash:

```
index.html#c=ABC123&j=https://sofaquiz.app/join/ABC123&l=cs
```

The status line then reads "Outside Cast".

## Debugging on a device

- The device must be registered in the console (Devices → Add New Device); after adding it,
  wait up to 15 minutes and reboot the device.
- Chrome DevTools: `chrome://inspect` on the same network, the receiver shows up as a Remote Target.
- The last received message is printed in the page footer.
