# Sapphire EMS — Laravel API

Secure REST API for the Sapphire EMS desktop app. Laravel 12 + Sanctum bearer tokens + MySQL (XAMPP).

## First-time setup (Windows + XAMPP)

1. Start **Apache** and **MySQL** in the XAMPP Control Panel (only MySQL is actually required).
2. Install **Composer** once if you don't have it: https://getcomposer.org/Composer-Setup.exe (point it at `C:\xampp\php\php.exe`).
3. Double-click **`setup.bat`**. It will:
   - `composer install` the PHP packages,
   - create `.env` and an `APP_KEY`,
   - create the `sapphire_ems` database in XAMPP MySQL,
   - run migrations and load demo data.
4. Double-click **`start-api.bat`** → API runs at `http://127.0.0.1:8000/api/v1` (keep the window open).

MySQL settings live in `.env` (`DB_DATABASE=sapphire_ems`, `DB_USERNAME=root`, empty password = XAMPP default).

## Web app

The same interface as the desktop app runs in the browser at **`/app/`** (e.g. `http://127.0.0.1:8000/app/`). It is built from `../sapphire-desktop` with `build-web.bat` into `public/app`. It signs in with a secure session cookie.

## Forgot password

Sign-in screen → **Forgot password?** → a 6-digit code is emailed (valid 15 minutes, 5 attempts).
Locally (`MAIL_MAILER=log`, `MAIL_LOG_CHANNEL=mail`) the email is written to `storage/logs/mail.log` instead of being sent.
On the live server set real SMTP details in `.env` (see `.env.example`).

## Updating an existing install

After pulling new code, double-click **`update-database.bat`** (runs `php artisan migrate`). Existing data is kept.

## Roles

| Role | Access |
|---|---|
| Super Admin | Everything, incl. geofence zones, departments, shifts and Super Admin accounts. Approves HR Managers' leave. |
| HR Manager | Directory, registration, payroll, events, attendance log/export, leave policies. Approves annual leave and Team Leads' leave. |
| Team Lead | Self-service + "Team & Approvals": team attendance and the team's **sick leave** approvals. |
| Employee | Own profile, geo-fenced check-in/out, leave requests, events. |

## Policy (built in)

- Annual leave 12 days/yr, sick leave 10 days/yr. Unused **sick** leave carries over to next year.
- Sick leave of more than 2 consecutive days requires a medical document.
- Shift 12:00 PM – 8:00 PM; grace until 12:20 PM; later check-ins are late.
- Late points: late check-in = 1 point, late check-in + early check-out = 2 points. 5 points in a row = 1 day salary deducted (gross ÷ 30). An on-time day resets the count.
- Work From Home and Half Day: every 2 of them (any dates, any mix) use 1 Annual Leave day; with no annual leave left, 1 day salary is deducted. Approved by HR.
- Outside the geofence the apps offer a Work From Home request; once approved, the employee can check in from anywhere that day.
- Super Admin sets office hours and the grace period in RBAC & Policies → Working Hours.
- Office geofence 31.4455196, 74.2959531 with a 50 m radius. Check-in / check-out outside it is rejected (not recorded).

## Accounts (`reset-database.bat`)

| Role | Name | Email | Login ID | Password |
|---|---|---|---|---|
| Super Admin (no attendance / leave) | Usman Nadeem | usman.nadeem@sapphiretechnologies.us | 10001 | `Admin@123` |
| HR Manager | HR Manager | hr@sapphiretechnologies.us | 10002 | `Manager@123` |
| Team Lead — IT | Sarfraz Ahmed | sarfraz.ahmed@sapphiretechnologies.us | 10003 | `Lead@1234` |
| Employee — IT (reports to Sarfraz) | Khurraim | khurraim@sapphiretechnologies.us | 10004 | `Employee@123` |
| Employee — IT (reports to Sarfraz) | Hammad | hammad@sapphiretechnologies.us | 10005 | `Employee@123` |
| Employee — IT (reports to Sarfraz) | Talha | talha@sapphiretechnologies.us | 10006 | `Employee@123` |

## Security

- Sanctum personal access tokens, 12-hour expiry, revoked on logout / password change / deactivation.
- Role middleware (`role:admin`) on every HR-admin endpoint; employees can only read their own profile, documents, attendance and leave.
- Login throttled (5/min per account+IP), API throttled (240/min/user), check-in throttled.
- Geofence distance is computed **on the server** (haversine) — the client only sends coordinates.
- Leave policy (notice, balance, overlap, medical document) is enforced server-side, not just in the UI.
- Uploads are size-limited and MIME-sniffed (PDF / images / Word); documents are stored privately (`storage/app/private`) and only downloadable by HR or the owner.
- CSV export is protected against formula injection. Salary / bank / CNIC fields are only returned to HR admins and the employee themselves.

## Main endpoints (`/api/v1`)

`POST auth/login` · `GET auth/me` · `POST auth/logout` · `PUT auth/password`
`GET|PUT company` · `GET lookups` · `GET|POST|PUT|DELETE events` · `POST|DELETE events/{id}/rsvp`
`GET|POST|PUT|DELETE employees` · `GET me/profile` · `POST employees/{id}/avatar|documents|assets|reset-password`
`GET attendance/today|me|daily|export` · `POST attendance/check-in|check-out` · `GET|POST|PUT|DELETE geofences`
`GET|POST|PUT|DELETE leave-types` · `GET leave/balances` · `GET leave/requests[/me]` · `POST leave/requests[/preview]` · `POST leave/requests/{id}/approve|decline|cancel`
`departments`, `shifts` (CRUD) · `GET notifications` · `POST notifications/read-all`
