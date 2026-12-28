-- نویكرنا 3: چوونا ژوور ب ناڤێ بكارئینەری. ئێك جار ل (Supabase > SQL Editor) كار پێ بكە.
begin;
alter table public.admins add column if not exists username text;
create unique index if not exists admins_username on public.admins(lower(username));
-- ناڤێ دەستپێكێ (mohammed) ە؛ سەرتراش دشێت ل داشبۆردی بگوهۆڕیت
update public.admins set username='mohammed' where username is null and user_id=(select user_id from public.admins order by user_id limit 1) and not exists(select 1 from public.admins where username is not null);

create or replace function public.login_email(p_username text) returns text language sql stable security definer set search_path='' as
$$ select u.email::text from public.admins a join auth.users u on u.id=a.user_id where lower(a.username)=lower(trim(p_username)) $$;
create or replace function public.my_username() returns text language sql stable security definer set search_path='' as
$$ select username from public.admins where user_id=auth.uid() $$;
create or replace function public.set_username(p_username text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'login'; end if;
  if lower(trim(p_username))!~'^[a-z0-9._-]{3,30}$' then raise exception 'name'; end if;
  update public.admins set username=lower(trim(p_username)) where user_id=auth.uid();
exception when unique_violation then raise exception 'used';
end $$;
revoke execute on function public.login_email(text),public.my_username(),public.set_username(text) from public;
grant execute on function public.login_email(text) to anon,authenticated;
grant execute on function public.my_username(),public.set_username(text) to authenticated;
commit;
notify pgrst,'reload schema';
select 'هاتە نویكرن ✅' as "ئەنجام";
