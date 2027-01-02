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
- French, English and Arabic (right to left). Runs on Cloudflare's free plan.

## Order rules

- Delivery costs 40 DH, free from 1000 DH. Pickup is free. Payment is on receipt.
- The shop confirms stock in its WhatsApp reply. The site does not count stock.
- With "Another model", only accessories that work with any phone are offered.
- The order is sent only in the WhatsApp message the customer chooses to send. The cart, language and phone model are remembered on their own phone.

## Adapt it for a client

Edit `site.config.json`.

- `name`, `logo` (replace `public/logo.svg`), `whatsappNumber`, `phone`, `address`, `hours`, `delivery`, `colors`.
- `models`: the phone models the shop sells accessories for.
- `products`: `perModel: true` means it is ordered for one phone model (case, glass). `fits` lists the models it works with. Leave both out if it works with any phone, and use `"fits": []` for things that are not phone accessories.
- `pack`: the discount, and one charger for every model.
- `featured` and `weekDeals`: what is put forward this week.

`whatsappNumber` uses the international format, for example `+212 6...`. Empty (the demo) lets you pick who receives the message. Product pictures are sample photos from Unsplash in `public/photos`; replace them with the client's own. Interface texts are in `src/i18n.js`, the page description in `index.html`.

## Search, side menu and AI advice

- **Search bar:** products by name, description, department or phone model. Accents, capitals and Arabic spelling variants do not matter, and results appear while typing. What can be found is built in `src/entries.js`.
- **Side menu:** the sections of the site, one tap away.
- **AI advice chat:** it asks which phone the client has, then suggests a phone, a laptop or accessories that fit, ready to add to the cart. It can only suggest what is in `site.config.json`: anything else the AI might invent is removed by the server. What it knows and its rules are in `worker/advice.js`, its texts in `src/helper-texts.js`.

The chat runs on Cloudflare Workers AI and needs no key. Cloudflare's free plan includes a daily allowance **shared by all the sites of the same account**; once it is used up, the chat says it is unavailable and offers WhatsApp, and the rest of the site keeps working. On a paid plan, use above the allowance is billed. One client can ask at most 8 questions a minute and the whole site 40 (`wrangler.jsonc`).

**Privacy:** what a client writes in the chat is sent to Cloudflare to get the answer. The site does not save or log it, and the chat asks clients not to write personal details.

## Run it

You need Node 22 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

The advice chat needs the Worker: use `npm start` instead (after `npx wrangler login`).

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address.

Tests (compatibility, pack price, delivery, message, translations, colour contrast):

```powershell
npm test
```

## Put it online for free

With a free Cloudflare account, sign in once with `npx wrangler login`, then:

```powershell
npm run deploy
```

## Credits

Fonts: Sora, Archivo and IBM Plex Sans Arabic (SIL Open Font License). Logo made for this project. Photos from Unsplash (Unsplash License).
