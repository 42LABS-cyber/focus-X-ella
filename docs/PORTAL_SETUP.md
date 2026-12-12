# FOCUS X-ELLA portal setup

## Vercel
The Vercel project is `focus-x-ella`, connected to `42LABS-cyber/focus-X-ella` on `main`. Configure these public variables in all Vercel environments:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Only the publishable key belongs in browser code. Never add the Supabase service-role or secret key to `NEXT_PUBLIC_*` variables.

## First administrator
1. In Supabase Authentication, invite or create the intended administrator account.
2. In the Supabase SQL editor, replace the email below with that account's exact email and run:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
where lower(email) = lower('ADMIN_EMAIL_HERE');
```

3. Confirm exactly one account was updated. Sign out and sign back in at `/admin` so the new app_metadata role claim is included in the session.
4. Never grant the role through user-editable user_metadata. Keep administrator credentials private and enable MFA on the account.

## Partner accounts
1. Invite each partner from Supabase Authentication.
2. Create a project in the administrator portal. New projects are marked partner-visible; partners still cannot see a project unless assigned.
3. Copy the partner user's Auth UUID and the project's UUID into Admin > Partner-access. Choose viewer or editor. The partner portal currently provides assigned-project visibility; editor workflows and document collaboration are a later enhancement.
4. Partners sign in at `/partners`. Row-level security restricts their project records to assigned projects.

## Content and storage
- Products, services, projects and articles can be created as drafts and published from Admin.
- Contact enquiries and newsletter subscribers are visible only to administrators.
- Website images and public assets can be uploaded under Admin > Assets into the public `site-assets` bucket.
- The `private-documents` bucket is private and currently reserved for a later authenticated document workflow.

## Domains and launch
The intended hostnames are `focusxella.com`, `admin.focusxella.com` and `partners.focusxella.com`. Add them to the Vercel project and configure the DNS records Vercel provides at the domain registrar. Do not consider these custom domains live until Vercel verifies them.

Before public launch, confirm the company's official contact details, social profiles, final brand assets, legal review of the privacy notice and terms, form anti-spam/rate-limiting, analytics consent requirements, and the administrator and partner accounts. The legal pages in this repository are starter copy and require review against actual operations and applicable Ugandan law.
