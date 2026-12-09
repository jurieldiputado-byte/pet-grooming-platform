# PawCare – Localhost setup and replacement guide

This package contains the updated PawCare source code for a school presentation/demo. It is not a production deployment package.

## What was updated

- Added a reusable `role` middleware and applied admin-only route protection to the admin dashboard, customer directory, service mutations, groomer mutations, availability mutations, and inquiry replies.
- Corrected the availability foreign-key naming so the database, Eloquent relationships, API, and booking controller consistently use `groomer_profile_id`.
- Repaired the broken grooming-record compatibility migration so it adds the fields expected by the current model instead of declaring a model class in a migration file.
- Made several older compatibility migrations safe against duplicate columns.
- Added a non-destructive schema reconciliation migration for older local databases.
- Added a repeatable demo seeder with admin, groomer, customer, pet, service, availability, appointment, grooming record, feedback, and inquiry examples.
- Made the React API URL configurable through `VITE_API_URL` while retaining the existing localhost default.

## Requirements

- PHP 8.3 or newer (the backend `composer.json` requires PHP `^8.3`)
- Composer
- Node.js and npm
- MySQL (XAMPP is fine)

## Install / replace steps

1. Back up your current project folder and export your current database in phpMyAdmin.
2. Extract this ZIP. Copy the updated `backend` and `frontend` folders into your project, or use this extracted project as the replacement copy.
3. In `backend`, copy `.env.example` to `.env`.
4. Create a MySQL database named `pawcare_db` in phpMyAdmin (or change `DB_DATABASE` in `.env` to your existing database name).
5. Check the database settings in `backend/.env`:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=pawcare_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```

6. Install and prepare Laravel:

   ```bash
   cd backend
   composer install
   php artisan key:generate
   php artisan migrate
   php artisan db:seed
   php artisan serve
   ```

7. In a second terminal, prepare React:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

8. Open `http://localhost:5173`.

## Demo accounts

All demo accounts use the password `Password123!`.

| Role | Email |
|---|---|
| Admin | `admin@gmail.com` |
| Groomer 1 | `groomer1@gmail.com` |
| Groomer 2 | `groomer2@gmail.com` |
| Groomer 3 | `groomer3@gmail.com` |
| Customer | `customer@gmail.com` |
| Customer 2 | `customer2@gmail.com` |

The seeder can be run again with `php artisan db:seed --class=DemoDataSeeder`. It uses update-or-create patterns for its sample records. Review your data before re-seeding if you have edited the sample records manually.

## If you want a completely fresh presentation database

Only do this if you are okay deleting all records in the configured database. First export a backup in phpMyAdmin, then run:

```bash
cd backend
php artisan migrate:fresh --seed
```

Do not run `migrate:fresh` against a database containing work you want to keep.

## Run locally

- React frontend: `http://localhost:5173`
- Laravel API: `http://127.0.0.1:8000/api`

To change the API address, edit `frontend/.env` (create it from `.env.example`) and set `VITE_API_URL`.

## Notes / verification limits

The source code was PHP syntax-checked and Laravel API routes were successfully listed. A full migration run could not be completed in the build environment because the PHP SQLite PDO driver is unavailable. The frontend build could not be completed because the uploaded `node_modules` directory lacks Vite/Rolldown's platform-specific native package. Run `composer install` and `npm install` on your own machine before testing.

Demo credentials are for localhost presentation only. Do not reuse them for a public deployment.
