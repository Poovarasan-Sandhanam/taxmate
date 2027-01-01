create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null
);

-- Supabase gives its public API roles full rights on new tables. Row level security
-- with no policies hides every row from them, but it does not cover TRUNCATE, so
-- remove the rights as well.
alter table public.users enable row level security;
revoke all on public.users from anon, authenticated;

-- Adds the users row when Supabase Auth creates an account.
--
-- Supabase Auth runs this with its own role, which has no rights on public.users, so
-- the function runs as its owner (security definer). The empty search_path stops
-- anyone from swapping in another table with the same name.
create function public.create_user_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email) values (new.id, new.email);
  return new;
end;
$$;

revoke execute on function public.create_user_row() from public, anon, authenticated;

create trigger create_user_row
after insert on auth.users
for each row execute function public.create_user_row();
