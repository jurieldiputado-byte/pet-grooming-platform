# PawCare localhost update notes

## Backend
- `app/Http/Middleware/EnsureUserHasRole.php` – new role middleware.
- `bootstrap/app.php` – registers the `role` middleware alias.
- `routes/api.php` – protects admin-only endpoints.
- `app/Models/Availability.php` and `app/Models/GroomerProfile.php` – use `groomer_profile_id` consistently.
- `app/Http/Controllers/Api/AvailabilityController.php` and `AppointmentController.php` – align availability field names.
- `app/Http/Controllers/Api/GroomingRecordController.php` – rejects unknown roles and safely checks nullable groomer profiles.
- `database/migrations/*` – fixes duplicate-column and grooming-record migration issues; adds a compatibility repair migration.
- `database/seeders/DemoDataSeeder.php` – adds demo data.
- `database/seeders/DatabaseSeeder.php` – calls the demo seeder.
- `.env.example` – uses simple local MySQL/file-based session/cache defaults.

## Frontend
- `src/api/axios.js` – supports `VITE_API_URL` with the current localhost URL as fallback.
- `.env.example` – documents the local API URL.

## Security / packaging
- The real `.env`, Git metadata, vendor dependencies, node_modules, generated dist files, and local SQLite database are not included in this ZIP. This prevents sharing local secrets and keeps the download smaller.
