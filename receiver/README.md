# Sofa Quiz – Cast Web Receiver

Statická stránka, kterou Google Cast spustí na televizi. Telefon (sender) ji otevře přes
App ID a posílá jí JSON zprávy v namespace `urn:x-cast:cz.majlant.quiz`.

## Nasazení (GitHub Pages)

1. Settings → Pages → Build and deployment → Source: **Deploy from a branch**,
   branch `main`, folder `/ (root)`.
2. Stránka pak běží na `https://milanjiricek.github.io/sofaquiz/receiver/`.
3. Tuhle adresu zadej v Cast SDK Developer Console jako **Receiver Application URL**.

## Protokol zpráv

| `type`  | pole                       | efekt na TV                      |
|---------|----------------------------|----------------------------------|
| `lobby` | `code`, `joinUrl` (volit.) | velký kód hry + QR kód z joinUrl |
| `text`  | `text`                     | zobrazí text                     |

Příklad pro Cast Command and Control tool (namespace výše, typ JSON):

```json
{ "type": "lobby", "code": "ABC123", "joinUrl": "https://sofaquiz.app/join/ABC123" }
```

## Test bez Castu

Stránka jde otevřít i v obyčejném prohlížeči, kód hry se předá v hashi:

```
index.html#c=ABC123&j=https://sofaquiz.app/join/ABC123
```

Ve stavovém řádku je pak „Mimo Cast“.

## Ladění na zařízení

- Zařízení musí být zaregistrované v konzoli (Devices → Add New Device), po přidání
  počkat až 15 minut a zařízení restartovat.
- Konzole Chromu: `chrome://inspect` na stejné síti, receiver se objeví jako Remote Target.
- Poslední přijatá zpráva se vypisuje v patičce stránky.
