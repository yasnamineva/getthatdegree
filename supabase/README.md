# Supabase setup

GetThatDegree runs without Supabase, saving everything in the browser. These steps switch on accounts, cloud sync, parental consent and the parent view.

1. **Create a project** at supabase.com in an **EU region** (for example Frankfurt), because the data belongs to minors and must stay in the EU. Leave **Automatically expose new tables** off: the migrations grant access themselves.
2. **Run the migrations in order.** In **SQL Editor**, run `migrations/20261031120000_initial.sql`, then `migrations/20261101120000_parent_suggestions.sql`, then `migrations/20261102120000_review_links.sql` (teacher review links), then `migrations/20261103120000_schools.sql` (counsellor dashboard), then `migrations/20261223120000_admissions_data.sql` (data review, reminders, error reports, audit trail), then `migrations/20261224120000_outcomes.sql` (shared application results and their figures), then `migrations/20261224130000_school_safety.sql` (school checks, code changes, removing colleagues), then `migrations/20261227120000_api_grants.sql` (which roles may use which table), then `migrations/20261227130000_birth_date_lock.sql` (a birth date is entered once), then `migrations/20261227140000_abuse_limits.sql` (daily AI spending ceiling, storage limits per account). The AI features stay off until that last one has run. With the Supabase CLI you can run `supabase link` and then `supabase db push` instead.
3. **Add the keys.** Copy `../.env.example` to `../.env.local` and fill it in from **Project Settings → API keys**:
   - `NEXT_PUBLIC_SUPABASE_URL`: the project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the publishable key. It's safe in the browser because row-level security protects the data.
   - `SUPABASE_SECRET_KEY`: the secret key. It is used **only on the server**, for parental-consent requests. Never commit it.
4. **Configure sign-in** under **Authentication**:
   - **URL Configuration:** set the Site URL (`http://localhost:3000` for local development) and add `http://localhost:3000/api/auth/callback` as a redirect URL. Add your production domain's callback too.
   - **Sign In / Providers:** leave Email on (magic links). For **Google**, add the OAuth client ID and secret from Google Cloud, using Supabase's callback URL as the authorised redirect.
   - **Email templates:** paste `templates/sign-in.html` into both **Confirm sign up** (first sign-in) and **Magic link** (later ones), and `templates/parent-invite.html` into **Invite user**. They link to our callback with a `token_hash`. Supabase's own links don't work here for parents, or in a different browser. New free projects can only edit templates after custom SMTP is set up.
   - **Emails:** use custom SMTP for production. Supabase's built-in sender is heavily rate-limited, and parental-consent invites go out by email.
5. **Restart** `npm run dev`. The header now shows **Sign in**.

## How it works

- `profiles` holds the role (student / parent), language and date of birth. A profile is created automatically when someone signs up.
- `student_state` holds the student's whole app document, the same data the browser stores. It syncs about a second after each change.
- **Under-14s:** students younger than 14, Bulgaria's age of digital consent, can't save anything to their account until a parent approves. The database enforces this through row-level security.
- **Parents:** a student asks for consent from the Account page. The parent receives a Supabase invite email (or signs in with an existing account) and approves on `/parent`. Approval creates a `parent_links` row, which gives the parent **read-only** access to the student's progress. Either side can withdraw it.
- **Privacy:** students can download their data or delete it from the Account page.

## Weekly parent email

Every Monday at 06:00 UTC, parents get a summary of their child's week: application strength, next step, deadlines in the next three weeks, applications and the careers they're exploring.

- **Scheduling:** `vercel.json` schedules `GET /api/cron/digest`. Vercel Cron sends `Authorization: Bearer $CRON_SECRET`.
- **Sending:** emails go through [Resend](https://resend.com). Set `RESEND_API_KEY`, verify your domain in Resend, and set `DIGEST_FROM`, for example `GetThatDegree <updates@getthatdegree.com>`. Also set `CRON_SECRET` and `NEXT_PUBLIC_SITE_URL`.
- **Dry run:** to test without sending, run
  `curl -H "Authorization: Bearer $CRON_SECRET" "http://localhost:3000/api/cron/digest?dry=1"`.
  It returns the counts and the first email's HTML.
- **What's skipped:** parents can switch the email off in the parent view, and students with nothing to report are skipped. The email holds no grades or letter text.

## Parent suggestions

A linked parent can suggest a programme, with an optional note, from `/parent`. The student sees it on their dashboard and adds it to their shortlist or declines. Row-level security ensures parents can only suggest to their own linked children, and only the student can accept or decline.

## Admissions data review

**Optional.** Records are kept correct by the weekly automatic check (`scripts/recheck-sources.mjs`), which needs neither Supabase nor a reviewer. Use the console below only when you want to approve or withdraw a record by hand.

The site reads `src/data/records/*.json`, so programme pages stay static. The database holds the review workflow around those records:

1. **Send records for review:** `node --env-file=.env.local scripts/push-records.mjs` (`--dry` to only count). New or changed content becomes a new version with status `needs_review`. Content the database already holds is left alone, so earlier decisions stand.
2. **Decide** at `/bg/admin` or `/en/admin`. Each value is shown beside its quote and source. A reason is required.
3. **Bring decisions back:** `node --env-file=.env.local scripts/pull-approved-records.mjs`, then deploy. Approved records become `verified` with a review date. Rejected ones become `withdrawn` and the site stops showing their values.
4. **Check links:** `node scripts/check-links.mjs` takes under a minute. "Blocked" means the site refuses automated visits: open those by hand.

Saved versions never change; every edit is a new version. A record's author or submitter can't approve it, so **corrections made in the database need two people**. Records imported from the files have no author, so any admin can review them.

### Give someone access

Roles can't be changed through the app. In the **SQL Editor**:

```sql
update public.profiles set role = 'admin' -- or 'researcher'
where id = (select id from auth.users where email = 'name@example.com');
```

- **admin** decides on records and sees the audit trail. **researcher** drafts records and handles tickets. Neither role gives access to student data.
- `counsellor` and `support` exist but give no extra access yet. Counsellors still get theirs by joining a school.
- Staff must use an authenticator app (**Authentication → Multi-Factor**, TOTP on). The database refuses to show or change review data without it. Ask new staff to open `/admin` and set it up as soon as they get the role.

## Deadline reminders

- **Creating:** students pick days for a date on the Deadlines page. The server only accepts dates an official page confirms for the intake, checked in the last 31 days. Under-14s need parental consent, as for all stored data.
- **Sending:** `vercel.json` runs `GET /api/cron/reminders` every day at 06:00 UTC, with the same `CRON_SECRET`, `RESEND_API_KEY` and `DIGEST_FROM` as the weekly email. All of them must be set, or the app says reminders aren't switched on.
- **Checked again before sending:** if the date is stale, changed, in conflict or past, the reminder is suppressed and a data-quality issue is opened.
- **No double sends:** each email carries the reminder's id as Resend's idempotency key. If Resend never answers, the job retries only while Resend still remembers the key (24 hours), then gives up and opens an issue.
- **Dry run:** `curl -H "Authorization: Bearer $CRON_SECRET" "http://localhost:3000/api/cron/reminders?dry=1"`.

## Application results and figures

Students can record what a university answered. With a separate opt-in, a reduced copy goes to `shared_outcomes`. Read `../../docs/outcome-data.md` before touching any of this.

- **Raw rows:** only the student who shared them can read or delete them. The secret key has no access either; use the SQL editor if you must look.
- **Release:** once per intake year, from 1 January after it, run `select public.release_outcome_figures(2027);` in the SQL editor. It can't be repeated or undone by running it again.
- **What is shown:** only programmes where at least 10 students got an offer and at least 10 were turned down or waitlisted, rounded down to a multiple of 5.
- **Tests:** `tests/outcomes.sql` checks these rules on a local throwaway Postgres. Never run it against a real project.

## API

Every `/api/v1` route goes through the gateway in `src/lib/server/gateway.ts`: access check, rate limits, validation, idempotency (`Idempotency-Key` header) and a log line without personal data. Success is `{ data, requestId }`, plus `page` for lists. Errors are `{ error: { code, message, requestId } }`.

| Route | Who |
|---|---|
| `GET /programmes`, `/programmes/{id}`, `/programmes/{id}/requirements`, `/programmes/{id}/intakes` | everyone |
| `POST /reports` | everyone, 5 an hour per address |
| `GET`, `POST /me/reminders`, `DELETE /reminders/{id}` | signed-in user, own reminders only |
| `GET`, `PUT`, `DELETE /me/outcomes` | signed-in user, own shared results only; `PUT` needs a student account that may store data |
| `GET`, `POST /admin/programmes`, `PATCH /admin/programmes/{id}`, `POST /admin/programmes/{id}/submit-review` | researcher or admin with MFA |
| `GET /admin/tickets`, `PATCH /admin/tickets/{id}` | researcher or admin with MFA |
| `POST /admin/reviews/{id}/decision` | admin with MFA |

There is no `me/profile` or `me/applications` route on purpose: the browser syncs the student's document straight to `student_state`, and row-level security limits it to its owner.

## What is kept, and for how long

- **Error reports** hold no account, name or address. Email addresses and phone numbers typed into the text are blanked out.
- **Audit trail:** can't be edited or deleted through the app. It holds account ids, field names and decisions, never student data. Decide with your data-protection adviser how long to keep it; removing old entries means the project owner disabling the trigger on purpose.
- **Shared results** are deleted when the student stops sharing, deletes their account data or closes the account, and when a parent withdraws consent for a child under 14. There is no automatic deletion after a release yet. Released figures stay.
- **Reminders** are deleted with the account, and a year after their date. **Idempotency keys and rate-limit counters** go after two days.
