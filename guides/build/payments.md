# How to take payments

Let a payment company handle the card. You send the buyer to its checkout page, and it tells your server when the money has arrived. This guide uses Stripe. The steps are much the same with other companies.

**Never ask for, read or save card numbers yourself.** With a hosted checkout page, they never touch your server.

## What you need

- A server. A page alone cannot take payments safely, because prices and keys must stay secret.
- Node.js LTS and two packages: `express` and `stripe`.
- A Stripe account. Test mode needs no real money. For real payments you give your identity, your business details and a bank account.
- Stripe takes a part of each payment. It depends on your country and the card, so look at the pricing page for your country.
- Stripe does not work in every country. Check that yours is on its list before you build. If not, choose a company that serves your country and look for the same two things: a hosted checkout page and signed webhooks.

## How the parts talk

1. The buyer presses **Buy**. The page sends only the name of the product.
2. Your server looks up the price and asks Stripe for a checkout page.
3. Your server sends the buyer to that page.
4. The buyer pays on Stripe's page.
5. Stripe sends your server a message, called a webhook: "this is paid".
6. Your server checks that the message really came from Stripe, then saves the order.
7. Stripe sends the buyer back to your "thank you" page.

Steps 5 and 7 can happen in any order. **Only step 5 proves that someone paid.** Anyone can type the address of your "thank you" page.

## Folders

**Hover over a name** to see what it is for. **Click it** to see the code.

- [`src/index.js`](#srcindexjs "Can contain: prices, checkout and the webhook. Not here: secret keys.")
- [`public/index.html`](#publicindexhtml "Can contain: products and Buy buttons. Not here: the price that is charged. The server decides that.")
- [`public/thanks.html`](#publicthankshtml "Can contain: a thank you. Not here: the product. Reaching this page does not prove payment.")
- [`.env`](#env "Can contain: your Stripe keys. Not here: anything you put on GitHub.")
- [`package.json`](../files/package-json.md "Can contain: package names and commands. Not here: keys.")
- [`.gitignore`](../files/gitignore.md "Can contain: .env, node_modules/ and shop.db. Not here: the secrets themselves.")

## The example

```sh
mkdir my-shop
cd my-shop
npm init -y
npm pkg set type=module
npm install express stripe
mkdir src public
```

### `.env`

```text
STRIPE_KEY=your-test-secret-key
STRIPE_WEBHOOK_SECRET=your-webhook-signing-secret
SITE=http://localhost:3000
```

Use the **test** key first. Test secret keys start with `sk_test_`, real ones with `sk_live_`. Put `.env` in `.gitignore` before your first commit.

### `src/index.js`

```js
import { DatabaseSync } from 'node:sqlite'
import express from 'express'
import Stripe from 'stripe'

const { STRIPE_KEY, STRIPE_WEBHOOK_SECRET, SITE, PORT = 3000 } = process.env
if (!STRIPE_KEY || !STRIPE_WEBHOOK_SECRET || !SITE) throw new Error('Fill in .env first')

const PRODUCTS = new Map([
  ['book', { name: 'My book', cents: 1500 }],
  ['course', { name: 'My course', cents: 4900 }],
])

const stripe = new Stripe(STRIPE_KEY)
const db = new DatabaseSync('shop.db')
db.exec(`CREATE TABLE IF NOT EXISTS orders (
  session_id TEXT PRIMARY KEY,
  product TEXT NOT NULL,
  email TEXT,
  cents INTEGER NOT NULL
)`)
const saveOrder = db.prepare('INSERT OR IGNORE INTO orders VALUES (?, ?, ?, ?)')

const app = express()

app.post('/webhook', express.raw({ type: 'application/json' }), (request, response) => {
  let event
  try {
    event = stripe.webhooks.constructEvent(
      request.body,
      request.headers['stripe-signature'],
      STRIPE_WEBHOOK_SECRET,
    )
  } catch (error) {
    console.error('Refused a webhook:', error.message)
    return response.status(400).send('Bad signature')
  }

  const paidEvents = ['checkout.session.completed', 'checkout.session.async_payment_succeeded']
  const session = event.data.object
  if (paidEvents.includes(event.type) && session.payment_status !== 'unpaid') {
    const { changes } = saveOrder.run(
      session.id,
      session.metadata.product,
      session.customer_details?.email ?? null,
      session.amount_total,
    )
    if (changes === 1) console.log(`Paid: ${session.metadata.product}`)
  }
  response.sendStatus(200)
})

app.use(express.static('public'))

app.post('/buy', express.urlencoded(), async (request, response) => {
  const id = request.body?.product
  const product = PRODUCTS.get(id)
  if (!product) return response.status(400).send('No such product')

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: product.cents,
        product_data: { name: product.name },
      },
    }],
    metadata: { product: id },
    success_url: `${SITE}/thanks.html`,
    cancel_url: SITE,
  })
  response.redirect(303, session.url)
})

app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`))
```

Four parts matter most:

- **The price is on the server.** The page sends `book`, not `15 dollars`. If the page sent the price, a buyer could change it to 1 cent.
- **`express.raw` keeps the message exactly as it arrived.** The signature is made from those exact bytes. If `express.json()` reads the message first, the check fails.
- **`constructEvent` checks the signature.** Without it, anyone can send your server a fake "this is paid".
- **`PRIMARY KEY` with `INSERT OR IGNORE` handles repeats.** Stripe can send the same event twice. The second one changes nothing, so nobody gets two books.

Money is in cents, as a whole number. A few currencies, such as the Japanese yen and the Vietnamese dong, have no cents, so `1500` means 1500 yen.

### `public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My shop</title>
</head>
<body>
  <h1>My book</h1>
  <p>$15</p>
  <form action="/buy" method="post">
    <button name="product" value="book">Buy the book</button>
  </form>
</body>
</html>
```

### `public/thanks.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Thank you</title>
</head>
<body>
  <h1>Thank you</h1>
  <p>We will email you as soon as the payment is confirmed.</p>
</body>
</html>
```

The example saves the order but does not send an email. Add that where it writes `Paid:`.

### Try it in test mode

1. Copy the test secret key from the Stripe Dashboard into `.env`.
2. Install the Stripe CLI, then run `stripe login`.
3. Run `stripe listen --forward-to localhost:3000/webhook`. It shows a signing secret. Put it in `.env` as `STRIPE_WEBHOOK_SECRET`.
4. In a second terminal, run `node --env-file=.env src/index.js`.
5. Buy the book with the test card `4242 4242 4242 4242`, any future date and any three numbers.
6. The terminal shows `Paid: book`.

Checked for this guide: valid, repeated, changed, old and unpaid messages, with made-up keys. No real Stripe account was used.

Also try a buyer who closes the page before paying. There must be no order.

## Publish it

1. Put the server online with `https`. See [How to put an app online](put-it-online.md).
2. Finish the identity and bank steps in Stripe.
3. In the Stripe Dashboard, add a webhook for `https://your-site.com/webhook`. Choose `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
4. Put the live key, the signing secret of that webhook and your real address in your host's settings. The test and live secrets are different.
5. Buy something yourself with a real card, then refund it in the Dashboard.
6. Before you sell, find out what your country asks for: tax, receipts, refunds and terms of sale.

The example uses SQLite, which is one file. Some hosts delete files at each restart. There, use PostgreSQL or a permanent disk.

Selling digital things inside an iPhone or Android app has its own rules. Apple and Google often require their own payment systems, so read their rules first.

## Keep it safe

- Keep the secret key on the server only. If it leaks, replace it in the Dashboard at once.
- Turn on two-step login for your Stripe account.
- Save what you need to help a buyer: the product, the email and the Stripe session. Never the card.
- Answer the webhook fast. Do slow work, such as making a file, after you save the order.
- Compare your orders with the Stripe Dashboard now and then.
- Do not log whole events. They contain names and email addresses.

## If it does not work

| You see | Try |
|---|---|
| `No signatures found matching the expected signature` | Wrong signing secret, or something read the message before `express.raw`. Put the webhook route above `express.json()` |
| `Timestamp outside the tolerance zone` | The message is old, or your server's clock is wrong |
| Paid, but no order | Look at the webhook in the Dashboard. It shows what your server answered. Stripe tries again for up to three days |
| `Invalid API Key provided` | The key has a missing letter or a space, or `.env` was not loaded |
| Orders appear in test mode but not in real mode | The live webhook is missing, or uses the test secret |
