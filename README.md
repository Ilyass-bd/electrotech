# Electrotech

Demo site for a phone and computer shop. It is not a real business: the name, products, phone models, prices and contacts are samples.

| Choose your phone | Phone of the week | The shop |
|---|---|---|
| ![Home](screenshots/home.png) | ![Featured](screenshots/featured.png) | ![Shop](screenshots/shop.png) |

| Arabic | Cart |
|---|---|
| ![Arabic](screenshots/arabic.png) | ![Cart](screenshots/cart.png) |

![Desktop](screenshots/desktop.png)

## What it does for the shop

- **Fewer wrong purchases:** the customer picks their phone and sees what fits it.
- **Bigger orders:** one button adds the case, screen glass and charger together, a little cheaper.
- **More orders:** the cart is sent on WhatsApp as a ready-written message.
- French, English and Arabic (right to left). No server to pay for or maintain.

## Order rules

- Delivery costs 40 DH, free from 1000 DH. Pickup is free. Payment is on receipt.
- The shop confirms stock in its WhatsApp reply. The site does not count stock.
- With "Another model", only accessories that work with any phone are offered.
- Nothing about the customer is sent anywhere except in the WhatsApp message they choose to send. The cart, language and phone model are remembered on their own phone.

## Adapt it for a client

Edit `site.config.json`.

- `name`, `logo` (replace `public/logo.svg`), `whatsappNumber`, `phone`, `address`, `hours`, `delivery`, `colors`.
- `models`: the phone models the shop sells accessories for.
- `products`: `perModel: true` means it is ordered for one phone model (case, glass). `fits` lists the models it works with. Leave both out if it works with any phone, and use `"fits": []` for things that are not phone accessories.
- `pack`: the discount, and one charger for every model.
- `featured` and `weekDeals`: what is put forward this week.

`whatsappNumber` uses the international format, for example `+212 6...`. Empty (the demo) lets you pick who receives the message. Product pictures are sample photos from Unsplash in `public/photos`; replace them with the client's own. Interface texts are in `src/i18n.js`, the page description in `index.html`.

## Run it

You need Node 22 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address.

Tests (compatibility, pack price, delivery, message, translations, colour contrast):

```powershell
npm test
```

## Put it online for free

Cloudflare Pages: connect the repository, build command `npm run build`, output directory `dist`.

## Credits

Fonts: Sora, Archivo and IBM Plex Sans Arabic (SIL Open Font License). Logo made for this project. Photos from Unsplash (Unsplash License).
