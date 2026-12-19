# MERN store

This learning project combines a React storefront with an Express API and MongoDB. Customers can browse products, write reviews, save a cart and view orders. Administrators manage products, users and deliveries.

## Run locally

Use Node.js 22.12+ or 24, npm and a disposable development database. Run the following from a Bash terminal.

```bash
git clone https://github.com/sanketpatel32/Ecommerce-Mern-App.git
cd Ecommerce-Mern-App
cp .env.example .env
npm ci
npm ci --prefix frontend
```

Edit the root `.env` using the [configuration example](.env.example). Set `NODE_ENV=development`, `PORT=5000`, `MONGO_URI`, a unique `JWT_SECRET` and a positive `PAGINATION_MAX_LIMIT`. Use test credentials for Razorpay and a development mail account for password resets. Keep these values out of Git.

Keep `RAZORPAY_KEY_SECRET` on the server. Earlier versions returned it from the public checkout configuration route. If you ran one with real credentials, rotate the key pair, update the server environment and clear cached configuration responses before using checkout again.

Start both processes with `npm run dev` from the repository root. Open [the storefront](http://localhost:3000). The frontend proxies API requests to port 5000. For separate terminals, run `npm run server` and `npm run client` from the same directory.

## Sample data

**Both seeder commands delete all orders, users and products in the configured database.** Check `MONGO_URI` first. The development setting alone cannot tell whether the database is safe to reset.

- To replace the contents of an isolated development database with sample data, run `npm run data:import -- --confirm-reset`.
- To clear those collections without importing data, run `npm run data:destroy -- --confirm-reset`.

The seeder refuses to proceed unless `NODE_ENV` is `development` and the command includes the confirmation flag.

## Checks and builds

- `npm test` runs offline tests for cart totals, storage recovery, reset checks and the public payment configuration. It requires no database or payment credentials.
- `npm test --prefix frontend -- --watchAll=false --runInBand` checks the profile form with a simulated update.
- `npm run build --prefix frontend` creates the React production bundle after installation. Run it before starting Express in production. Express serves `frontend/build/`, which is generated locally and excluded from Git.

The sample cart uses a shipping fee of ₹10 for nonempty orders up to ₹100 and a 15% tax on items. Saved carts are local to the browser. If storage is unavailable, changes last only until the page reloads.

Treat this project as a reference. Checkout and account recovery require separate integration tests before deployment.
