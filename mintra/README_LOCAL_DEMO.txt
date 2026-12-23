STYLEIQ - CONNECTED LOCAL STORE

This updated version connects the storefront to the Express backend and MongoDB Atlas.
It includes email verification, customer addresses, saved order history, return requests,
and an admin dashboard for orders, customers and returns.

WINDOWS QUICK START
1. Extract this ZIP.
2. Open mintra\backend\.env and configure MONGO_URI, JWT_SECRET, ADMIN_EMAIL and OTP options.
3. Double-click start-styleiq.bat. It opens separate backend and frontend terminals, and seeds the product catalogue.
4. Open http://localhost:5173. Keep both terminals open.

FIRST-TIME DATABASE SETUP
1. In a terminal inside mintra\backend, run: npm.cmd install
2. Ensure backend\.env contains your MongoDB Atlas URI and a unique JWT_SECRET.
3. Run: npm.cmd run seed
   This imports the bundled storefront product catalogue into MongoDB Atlas.
4. Run: npm.cmd start

EMAIL OTP
- During local development, OTP_DEV_MODE=true prints the 6-digit code in the backend terminal.
- For real email delivery, configure RESEND_API_KEY and EMAIL_FROM in backend\.env. The sender must be verified with your email provider.
- Do not deploy with OTP_DEV_MODE=true. Do not share .env files or database credentials.

ADMIN ACCESS
- Set ADMIN_EMAIL to the email address you will use for the administrator account before registering.
- Register using that email, verify its OTP, then open http://localhost:5173/admin.
- Existing accounts created before this update may need to register/verify again if they were never email-verified.

CHECKOUT AND PAYMENTS
- Checkout saves an order and delivery details in MongoDB Atlas.
- Cash on Delivery is enabled. Online payment is disabled until a real payment gateway is configured and tested.
- Orders placed before signing in still appear in the admin order list, but customer self-service order history is tied to the verified account email.

RETURNS
- Return requests are enabled for delivered orders within RETURN_WINDOW_DAYS (default 7).
- Confirm the return window, item exclusions, pickup terms, shipping charges, contact details and refund method before publishing the policy.
- Admin status “Refund processed” is a manual record, not an automatic bank/payment refund.

IMPORTANT
- This is an upgraded local development build, not a production deployment. Before taking real customer orders, deploy over HTTPS, configure verified email delivery, payment gateway webhooks if online payment is needed, legal/privacy documents, backups, monitoring and real shipping/return arrangements.
