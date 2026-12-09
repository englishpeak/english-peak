# Pasos para publicar esta actualización

1. Abre **Supabase → SQL Editor**.
2. Ejecuta todo el contenido de `supabase_downloads_setup.sql` una sola vez.
3. Ejecuta `supabase_pricing_setup.sql` una sola vez para habilitar **Admin → Pricing** y evitar el aviso “Pricing setup missing”.
4. Publica los archivos del sitio actualizados.
5. En **Admin → Downloads**, asigna a cada categoría uno de estos accesos:
   - **Todos**: visitantes y miembros.
   - **Sólo ePeak+**: miembros premium, teachers, courtesy y admins.

Los archivos sin categoría aparecen en **General Downloads** y siempre requieren que el visitante inicie sesión, aunque tenga una cuenta gratuita.

En **Admin → Users**, haz clic en cualquier tarjeta de estadísticas para filtrar la tabla. La tarjeta **Total Users** elimina el filtro; el buscador de nombre o correo se puede usar al mismo tiempo.


En **Admin → Pricing**, si ves “Pricing setup missing”, ejecuta `supabase_pricing_setup.sql` en Supabase SQL Editor y vuelve a presionar **Refresh**.

## Placement assessment

The `/placement` direct link uses the existing `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` server variables and the `site_settings` table from
`supabase_pricing_setup.sql`. If the table is already configured for Admin →
Pricing, no database migration or new environment variables are required.

After deployment, sign in to **Admin → Placement**, choose the original
`placement.txt`, and select **Save assessment**. The upload stores the test in a
private database setting so the questions and answers stay out of the public
repository. To grant access to signed-in members without ePeak+, choose an
expiration time and select **Activate new code**. Copy the code at activation
and share it with the `/placement` link. You can revoke it from the same tab.

## Academic Management Phase 1

Before deploying `/teachers`, apply `supabase/migrations/202607280001_phase1_academic_management.sql` to the production Supabase project (with `supabase db push` when the project is linked, or by pasting the file into the Supabase SQL Editor). The migration creates the canonical `ep_*` tables, RLS policies, helper functions, triggers, and initial teacher profile rows, then asks PostgREST to reload its schema cache. Deploy the static application files after the migration. No new environment variables or authentication changes are required.

### Student payments in Supabase SQL Editor

Apply all timestamped academic migrations in order. If the student-payment
migration was interrupted, run
`supabase/sql-editor/student_payment_currencies.sql`. Copy the contents of that
`.sql` file only: `diff --git`, `---`, `+++`, and leading patch `+` characters are
Git review syntax, not SQL.

The SQL Editor script is safe to resume because it uses `ADD COLUMN IF NOT
EXISTS`, `DROP CONSTRAINT IF EXISTS`, and `CREATE INDEX IF NOT EXISTS` before
reloading the PostgREST schema cache.

## Account closure

Apply `supabase/migrations/202607300001_account_closure.sql` before deploying the profile account-closure UI and `/api/close-account`. The endpoint uses the existing `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `STRIPE_SECRET_KEY` environment variables. Keep the service-role key server-side: the migration only grants its cleanup function to `service_role`.

## Production signup and password-reset emails

Supabase Auth sends these emails. Its [built-in sender](https://supabase.com/docs/guides/auth/testing-auth-flows#test-email-flows-on-a-hosted-project) is limited to two emails per project per hour and sends only to project team members. A website deployment cannot increase that quota.

1. In [ePeak’s Supabase SMTP settings](https://supabase.com/dashboard/project/jnqekougzmihjqffhuva/auth/smtp), check which sender is active. If Auth uses the built-in sender, enable custom SMTP with a transactional provider and a verified sending domain. Enter the SMTP credentials in Supabase and disable provider click tracking for Auth emails. [Supabase SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)
2. In [Auth Rate Limits](https://supabase.com/dashboard/project/jnqekougzmihjqffhuva/auth/rate-limits), set the email quota based on peak signup and password-reset traffic and the provider’s sending limits. Supabase starts custom SMTP at 30 emails per hour.
3. Keep **Confirm email** enabled and verify that `https://epeak.app/` is an allowed redirect in [URL Configuration](https://supabase.com/dashboard/project/jnqekougzmihjqffhuva/auth/url-configuration).
4. From the live site in a private window, register with an external test inbox you control. Confirm that the email arrives, the link returns to ePeak, and email/password sign-in works. Request a password reset for that test account and verify that the email arrives too.

### Use epeak.app in new signup confirmation emails

Deploy `confirm-signup.html` and verify it opens at [epeak.app/confirm-signup.html](https://epeak.app/confirm-signup.html) before updating the [Confirm sign up template](https://supabase.com/dashboard/project/jnqekougzmihjqffhuva/auth/templates). Use this confirmation email body.

```html
<h2>Confirm your ePeak email</h2>
<p>Follow the link below to finish creating your ePeak account.</p>
<p><a href="https://epeak.app/confirm-signup.html#confirmation_url={{ .ConfirmationURL | urlquery }}">Confirm email address</a></p>
```

The ePeak page waits for the recipient to click **Confirm email** before opening the single-use Supabase verification URL. Test a fresh signup after saving the template. [Supabase guidance for confirmation pages](https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching)

## Multiple open pay days

Before deploying the updated `/teachers` application, apply
`supabase/migrations/202610150001_multiple_open_pay_days.sql` after the earlier
academic migrations. It preserves existing reports and gives each teacher one
report per pay day, including when two pay dates fall within the same week.
Activate each desired date in **Payments → Activate pay day**. Activating another
date leaves existing dates open. All open dates appear on the administrator and
teacher overviews, and each date has its own reporting or closing action.

## Reopening pay days

Admins can reopen a date through **Payments → Activate pay day** or
**Previously closed pay days → Reopen reporting** on Overview or Payments.
Reopening changes only that pay day's status and preserves the original period,
creator, and submitted reports. Other open pay days stay active. Selecting an
already-open date succeeds without creating a duplicate. This fix needs no new
migration beyond the multiple-open-pay-days migration above.

## Teaching-hours submission error after the pay-day update

`there is no unique or exclusion constraint matching the ON CONFLICT specification`
means the deployed report upsert is using `(teacher_user_id, pay_day_id)` before
the matching database index exists. Apply the complete
`supabase/migrations/202610150001_multiple_open_pay_days.sql` in Supabase SQL
Editor, then deploy the updated `/teachers` files, including `pay-reports.js`.
The migration preserves reports and hours; it must run before two pay dates in
the same week can both accept a report from the same teacher.

The submission fix uses an exact teacher/pay-day lookup and an insert or a
guarded update by report ID, so ordinary submissions and edits also work before
that migration is applied. It never falls back to overwriting another pay day's
report or a historical weekly-only report. If the old weekly constraint still
blocks a second date in the same week, it stops before replacing any hour lines
and asks for the pay-day update to be completed. Repeated submissions are disabled
while a save is in progress. No new database migration is required for this fix.

## Adjusting teacher pay reports

Apply `supabase/migrations/202611270001_adjust_pay_report_hours.sql` to the
production Supabase project to enable hour adjustments in **Teachers → Pay
Reports → Adjust totals**. The migration saves corrected hours and payment
totals together and updates class deductions for approved and paid reports.

## Página pública de English Peak

1. Aplica la migración `supabase/migrations/20261209202015_english_peak_public_school.sql` al proyecto de Supabase que usa ePeak. Requiere la migración académica que define `public.ep_is_admin()`.
2. Publica la aplicación en Vercel. `/englishpeak` es la vista previa de acceso directo y devuelve `X-Robots-Tag: noindex`. Cuando llegue el lanzamiento oficial, elimina las entradas de esa cabecera en `vercel.json`.
3. En **Admin Panel → English Peak → Settings**, configura el destino oficial de contacto. Los botones usan primero la URL principal, después WhatsApp y luego el correo. El enlace oficial de Cambridge Evolve es opcional.
4. Añade las fotos aprobadas en `images/englishpeak/teachers/`. Los archivos iniciales son `alfred.jpg`, `esteban.jpg`, `tony.jpg`, `salvador.jpg`, `joab.jpg`, `mirna.jpg`, `alex.jpg` y `sonia.jpg`. Mientras tanto, se muestran las iniciales.

La migración inicializa el contenido una sola vez. Las tarifas, los perfiles, las preguntas y los testimonios se gestionan desde `/admin/englishpeak`. Los permisos de administrador se conceden y revocan desde la base de datos o mediante el rol de servicio.

### English Peak contact form

Apply the `*_english_peak_contact.sql` migration before deploying Phase 5. The form posts to the same-origin Vercel route `/api/english-peak-contact`. It uses the existing server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The admin panel shows saved enquiries even when email delivery is unavailable.

To enable email notifications:

1. Add a sending domain you control in Resend and publish the DNS records shown by Resend, then verify the domain. [Resend domain setup](https://resend.com/docs/dashboard/domains/introduction)
2. Create a Resend API key with Sending access for the verified domain. In the **Production** environment of the existing English Peak Vercel project, set `RESEND_API_KEY` to that key and `ENGLISH_PEAK_CONTACT_FROM` to an address at the verified domain, optionally with the display name English Peak. Set `ENGLISH_PEAK_CONTACT_TO` to `englishpeak@icloud.com`. The endpoint defaults to that recipient when the last variable is omitted. [Resend API keys](https://resend.com/docs/dashboard/api-keys/introduction) · [Vercel environment variables](https://vercel.com/docs/environment-variables)
3. Redeploy the production project. Submit a message labelled **Prueba de contacto de English Peak** from `/englishpeak` using an email address you control. Verify the enquiry and **Accepted by provider** status in **Contact Inbox**, check that it arrives in iCloud Mail, and confirm that Reply addresses the test sender.

In the inbox, **Retry email** retries a saved enquiry. Provider acceptance records the acceptance time and provider ID. After an unconfirmed attempt, the safe retry window closes before Resend expires its idempotency key. Check the Resend send log before handling an older unconfirmed notification manually. [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys)
