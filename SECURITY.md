# Security

## Reporting

Use GitHub's private vulnerability reporting (Security → Report a vulnerability)
for this repository, with a description and reproduction steps. Please do not
open a public issue for an unpatched vulnerability.

## Trust boundary

BattleBoard is a static Next.js client. The `NEXT_PUBLIC_SUPABASE_ANON_KEY` is
shipped to every browser by design, so **Row Level Security (RLS) in Supabase is
the only thing protecting project data**. The client-side `user_id` filters are
not a security boundary.

Before deploying, confirm in Supabase:

- [ ] RLS is **enabled** on `public.projects`.
- [ ] Policies restrict `select`, `insert`, `update` and `delete` to
      `auth.uid() = user_id`.
- [ ] The `service_role` key is never used in the client or exposed to it.
- [ ] Auth settings require email confirmation / a password as intended.

Example policies (apply in the Supabase SQL editor, review before running):

```sql
alter table public.projects enable row level security;

create policy "projects_select_own" on public.projects
  for select using (auth.uid() = user_id);
create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = user_id);
create policy "projects_update_own" on public.projects
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = user_id);
```

## Client protections in this repo

- A stored session is **validated with the auth server** (`supabase.auth.getUser()`)
  before the board is shown. A forged `localStorage` session is signed out.
- The offline fallback only trusts an account that was verified previously.
- Project caches are namespaced per account (`pb_projects:<user id>`) and are
  removed on sign-out; the service worker cache is cleared at the same time.
- Security headers and a Content Security Policy are set in `next.config.js`.
- The PWA service worker only caches successful same-origin responses.

## Environment

Keep `.env.local` out of git. Only public values (`NEXT_PUBLIC_*`) belong in the
client bundle; rotate any key that was ever committed or shared.
