create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.focus_x_ella_admin_allowlist()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if lower(coalesce(new.email, '')) = 'e45971854@gmail.com'
     and new.email_confirmed_at is not null then
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                              || jsonb_build_object('role', 'admin')
     where id = new.id;
  elsif tg_op = 'UPDATE'
        and lower(coalesce(old.email, '')) = 'e45971854@gmail.com' then
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) - 'role'
     where id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function private.focus_x_ella_admin_allowlist() from public, anon, authenticated;

drop trigger if exists focus_x_ella_admin_allowlist on auth.users;
create trigger focus_x_ella_admin_allowlist
after insert or update of email, email_confirmed_at
on auth.users
for each row
execute function private.focus_x_ella_admin_allowlist();
