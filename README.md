# Tuft — Kids' Knitwear Store (demo)

An **original rebuild** of the kids'/baby knitwear Shopify theme shown in
SmartDuke Technologies Facebook reel 9, "A Shopify Theme (kids)" — Tuft for
Shopify (studio.smartduke.com/templates/tuft-shopify). The reel was watched
frame-by-frame; everything here (code, copy, SVG garment art) was written
from scratch from what the reel shows. No source code, images, or assets from
the seller were copied or used.

## What it is

A soft pastel demo store for baby/toddler knitwear: cream background, pastel
blue / yellow / pink / mint, rounded friendly shapes, Fraunces serif + Nunito
sans. All visuals are hand-drawn inline SVG — no external photos.

## Features

- **Header** — TUFT brand, nav (Shop / Pointelle / About), EN/AR language
  toggle, bag button with live count.
- **Hero** — "Soft knits for little ones" with a hand-drawn SVG blue cardigan
  and a Pointelle callout explaining the openwork knit detail from the reel.
- **Collection** — 6 invented products with demo prices: Blue Cardigan $38,
  Yellow Romper $32, Pointelle Knit Set $46, Mint Bonnet $18, Rose Dress $42,
  Cream Booties $22. Each has an SVG garment visual with a visible
  Pointelle/diamond knit pattern.
- **Size by age** — 0–6m, 6–12m, 1–2y, 2–3y. A size must be picked before a
  product can be added to the bag.
- **Magnifier (lens)** — in the product detail modal, hovering the product
  visual shows a circular zoom lens that follows the pointer and shows the
  knit texture magnified 2.5× (a scaled clone of the same SVG, translated so
  the point under the cursor stays centred in the lens). On touch, tapping
  the visual toggles the lens at that point; a lens on/off button is also
  provided.
- **Product detail modal** — magnifier, size-by-age selector, quantity,
  add to bag.
- **Why Tuft** — soft organic cotton, gentle on skin, machine washable —
  plus an age → height/weight size guide table.
- **Bag drawer** — quantities, remove, subtotal, validated demo checkout
  (name + email validation) returning a demo order number (e.g. TUFT-123456).
  No payment is taken. Bag and language persist in localStorage.
- **Footer** — newsletter signup with email validation, and a demo note.
- **Bilingual EN/AR** with full RTL and saved language preference.
  `locales/en/common.json` and `locales/ar/common.json` have exact key parity
  (108 keys each, verified with a recursive key comparison).

## How to run

```bash
npm run build    # TypeScript + Vite production build
npm run preview  # serve the built site locally
npm run dev      # development server
```

## Demo note

Demo store — original rebuild from the reel frames. All products and prices
are examples.
