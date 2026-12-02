# Running the POS with the API

The backend is a sibling folder named `resturent_table_order_backend`. Start it before the frontend.

## 1. Configure and start the backend

```powershell
cd ..\resturent_table_order_backend
Copy-Item .env.example .env
```

In the backend `.env`, set:

- `MONGODB_URI`: your MongoDB Atlas connection string and database name
- `JWT_SECRET`: a private random value with at least 32 characters
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: initial admin credentials; password must be at least 12 characters
- `CLIENT_URL=http://localhost:3000,http://127.0.0.1:3000`
- Cloudinary values if you want image uploads (optional; all three must be set)

Then run:

```powershell
npm install
npm run seed:admin
npm run dev
```

The seed command creates the admin account and starter menu categories/products. You can run it again safely to ensure they exist.

## 2. Create waiter accounts

Sign in as the admin and use the backend endpoint `POST http://localhost:5000/api/auth/waiters` with the admin JWT in the `Authorization: Bearer <token>` header. Send a JSON body containing `name`, `email`, and a password of at least 12 characters. Each waiter can then sign in at `/login` with their own email and password.

Waiters are taken directly to Active Orders. They can view pending orders and mark them completed; admin pages, order editing, cancellation, and payment management remain restricted.

## 3. Configure and start the frontend

Open another terminal in the main project folder:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Vite runs at `http://localhost:3000`; the API defaults to `http://localhost:5000`. Visit `/login`, sign in with the admin credentials from the backend `.env`, and successful login redirects to `/admin`.

The public POS loads menu data from MongoDB and creates orders through the API. Publicly created orders are marked payment-pending; an admin confirms collected payments on the Sales page. Sales/profit, product management, and customer records require admin authentication.

Restaurant receipt preferences in the existing Settings page still use browser storage because the backend does not currently expose a settings endpoint.
