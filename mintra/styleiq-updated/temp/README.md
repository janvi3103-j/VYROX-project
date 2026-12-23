# StyleIQ storefront (connected local development)

The frontend is configured to use the Express API at `http://localhost:5000/api` by default. It is not a standalone no-database demo in this updated package.

## Start the complete project

1. Configure `../../backend/.env` from `mintra/backend/.env.example` (the exact path from this folder is `../../backend/.env`).
2. From the extracted `mintra` folder, run `start-styleiq.bat`.
3. The launcher opens a backend terminal and a frontend terminal. It installs packages when missing, seeds the product catalogue into MongoDB, starts the API, and starts Vite.
4. Open `http://localhost:5173` and keep both windows open.

## Manual frontend start

```powershell
npm.cmd install
npm.cmd run dev
```

The backend must already be running and the product catalogue must be seeded for connected storefront functionality.

See `mintra/SETUP_ENGLISH.md` for the full Windows and MongoDB Atlas instructions.

## Included connected features

- Email OTP registration and email-verified account sign-in.
- Customer address book and checkout address selection.
- MongoDB-backed orders and customer order history.
- Cash on Delivery checkout.
- Customer return requests and a draft return/refund policy page.
- Admin dashboard for orders, customer/address records, products and returns.

## External services still required for a public production store

- A real email sender (Resend) for email OTP delivery. Without it, local development OTP is printed in the backend terminal.
- Payment gateway credentials and verified webhook handling for online payment.
- A real courier/shipping integration, customer order notifications, production hosting over HTTPS, backups and finalized legal/store policies.

Do not deploy with `OTP_DEV_MODE=true`, and never commit or share `.env` files.
