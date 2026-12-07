# Creatronics

Creatronics is a demo electronics storefront built with HTML, CSS, and vanilla
JavaScript. The catalog and product pages run in the browser, and the cart
persists in local storage. A Netlify Function creates Stripe Checkout sessions.

## Preview the storefront

With Python 3 installed, serve the static files from the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory src/creatronics
```

Open <http://127.0.0.1:8000> to browse products and try the cart. This preview
does not run the checkout function. The Python package and `uv` are not needed
to run the storefront.

## Test checkout locally

1. Install Node.js and npm. From the repository root, run:

   ```sh
   cd src/creatronics
   npm install
   ```

2. In Stripe test mode, create a Price for each product (`aura-pro` and
   `apex-case`). Replace the placeholder IDs in `PRICE_MAP` in
   [`create-checkout.js`](./src/creatronics/netlify/functions/create-checkout.js)
   with the corresponding test Price IDs. Keep them in sync with the amounts
   shown in [`data.js`](./src/creatronics/js/data.js): Stripe charges the mapped
   Price, not the amount displayed in the browser.
3. In the same directory, set `STRIPE_SECRET_KEY` to your Stripe test secret key
   in a local `.env` file. Do not commit the file or put the key in browser code.
4. Run `npx netlify-cli dev` from the same directory and open the URL it prints.
   Add an item and select **Checkout**. Confirm that Stripe shows the expected
   product, amount, and quantity, then complete or cancel a test payment to check
   that you return to the storefront.

Checkout currently maps Prices by product ID only. Color and model selections
appear in the cart but are not passed through to Stripe Checkout.

## Deploy to Netlify

Set the Netlify base directory to `src/creatronics` and leave the build command
blank. The [Netlify configuration](./src/creatronics/netlify.toml) publishes the
base directory and loads functions from `netlify/functions`. Set
`STRIPE_SECRET_KEY` in the Netlify site environment for Functions and use Price
IDs from the same Stripe mode as the key.

## Project layout

- [`index.html`](./src/creatronics/index.html) and [`styles.css`](./src/creatronics/css/styles.css): storefront markup and styling.
- [`data.js`](./src/creatronics/js/data.js): catalog, product options, and display prices.
- [`cart.js`](./src/creatronics/js/cart.js) and [`app.js`](./src/creatronics/js/app.js): cart storage, storefront interactions, and checkout requests.
- [`create-checkout.js`](./src/creatronics/netlify/functions/create-checkout.js): server-side product-to-Price mapping and Stripe session creation.
