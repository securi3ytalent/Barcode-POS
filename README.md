# Barcode POS (React + Vite)

A simple POS-style web app where products can be sold by barcode input/scanning.

## POC Image

![POC](src/assets/POC.png)

## Features

- Barcode input box (manual type or scanner input)
- Enter key to add scanned product to cart
- Demo product database with stock
- Cart management (add, remove, clear)
- Checkout with total items and grand total
- Barcode image preview for each product
- Barcode image download (`.svg`) button

## Demo Barcodes

Use any of these to test:

- `8901234560012`
- `8901234560029`
- `8901234560036`
- `8901234560043`
- `8901234560050`

## Tech Stack

- React
- Vite
- JsBarcode

## Project Setup

```bash
cd barcode-pos
npm install
```

## Run Development Server

```bash
npm run dev
```

Then open the local URL shown in terminal (usually `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

## How Barcode Scanner Works

Most barcode scanners work like a keyboard:

1. Scanner sends barcode digits into focused input field.
2. Scanner usually sends `Enter` at the end.
3. App catches `Enter` and adds product to cart.

If your scanner does not send `Enter`, either:

- configure scanner suffix to `Enter`, or
- click `Add Product` after scan.

## Manual Testing Without Scanner

1. Open app in browser.
2. Type one demo barcode in input.
3. Press `Enter`.
4. Verify:
   - product added to cart
   - stock decreased
   - totals updated

## File Structure

```text
barcode-pos/
  src/
    App.jsx
    App.css
    index.css
  package.json
  vite.config.js
```

## Notes

- This is a frontend demo app with in-memory state.
- Data resets on page refresh.
- For real business use, add backend + database + authentication.
