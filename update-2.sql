-- نویكرنا 2: ئێك جار ل (Supabase > SQL Editor) كار پێ بكە. ئەگەر دوبارە بهێتە كرن ژی چ زیان ناگەهینیت.
begin;
alter table public.settings add column if not exists content jsonb not null default '{}';
alter table public.bookings add column if not exists note text not null default '';
alter table public.bookings add column if not exists cancelled_at timestamptz;
alter table public.services drop constraint if exists services_category_check;
update public.services set solo=false;
insert into public.services(name,name_ar,price,dur_min,icon,category,sort) select 'فیركرنا پرچێ','فير للشعر',2000,15,'dryer','main',coalesce(max(sort),0)+1 from public.services having not exists(select 1 from public.services where icon='dryer');

create or replace function public.book(p_services bigint[],p_day date,p_start int,p_name text,p_phone text) returns uuid language plpgsql security definer set search_path='' as $$
declare s record; o public.day_hours; h public.hours; c public.settings; t timestamp:=now() at time zone 'Asia/Baghdad'; e int; r uuid; ph text:=regexp_replace(p_phone,'[^0-9+]','','g');
begin
  if length(trim(coalesce(p_name,'')))not between 1 and 60 then raise exception 'name'; end if;
  if ph is null or ph!~'^07[3-9][0-9]{8}$' then raise exception 'phone'; end if;
  select count(*) k,sum(dur_min)::int dur_min,sum(price)::int price,string_agg(name,' + ' order by sort,id) name,array_agg(id order by sort,id) ids into s from public.services where id=any(p_services) and active;
  if s.k=0 or s.k<>cardinality(p_services) then raise exception 'service'; end if;
  select * into c from public.settings where id=1; select * into h from public.hours where dow=extract(dow from p_day);
  select * into o from public.day_hours where day=p_day; if found then h.dow:=extract(dow from p_day); h.closed:=false; h.open_min:=o.open_min; h.close_min:=o.close_min; end if;
  e:=p_start+s.dur_min;
  if p_day<t::date or(p_day=t::date and p_start<extract(hour from t)*60+extract(minute from t))then raise exception 'past'; end if;
  if h.dow is null or h.closed or p_day>t::date+c.horizon_days or p_start<h.open_min or e>h.close_min or p_start%15<>0
    or(h.break_start is not null and p_start<h.break_end and e>h.break_start) or exists(select 1 from public.days_off where day=p_day) then raise exception 'closed'; end if;
  perform pg_advisory_xact_lock(hashtext(ph));
  if(select count(*) from public.bookings where phone=ph and status='booked' and day>=t::date)>=3 then raise exception 'many'; end if;
  insert into public.bookings(day,start_min,dur_min,service_name,service_ids,price,customer,phone,source)
    values(p_day,p_start,s.dur_min,s.name,s.ids,s.price,trim(p_name),ph,'web') returning id into r;
  return r;
exception when exclusion_violation then raise exception 'taken';
end $$;

drop function if exists public.my_bookings(uuid[]);
create function public.my_bookings(p_ids uuid[]) returns table(id uuid,day date,start_min int,dur_min int,service_name text,service_ids bigint[],price int,status text) language sql stable security definer set search_path='' as
$$ select b.id,b.day,b.start_min,b.dur_min,b.service_name,b.service_ids,b.price,b.status from public.bookings b where b.id=any(p_ids[1:20]) and b.source='web' and b.day>=(now() at time zone 'Asia/Baghdad')::date order by b.day,b.start_min $$;

-- كڕیار نەشێت بێ نڤیسینا ئەگەرێ هەلوەشینیت
drop function if exists public.cancel_booking(uuid);
create or replace function public.cancel_booking(p_id uuid,p_note text) returns void language plpgsql security definer set search_path='' as $$
declare t timestamp:=now() at time zone 'Asia/Baghdad';
begin
  if length(trim(coalesce(p_note,'')))<3 then raise exception 'note'; end if;
  update public.bookings set status='cancelled',note=left(trim(p_note),300),cancelled_at=now() where id=p_id and source='web' and status='booked' and day+make_interval(mins=>start_min+dur_min)>t;
  if not found then raise exception 'gone'; end if;
end $$;

create or replace function public.notify_telegram() returns trigger language plpgsql security definer set search_path='' as $$
declare g public.telegram; m int:=new.start_min; w text;
begin
  if new.source<>'web' or(tg_op='UPDATE' and(new.status<>'cancelled' or old.status='cancelled' or public.is_admin()))then return new; end if;
  select * into g from public.telegram where id=1;
  if coalesce(g.token,'')='' or coalesce(g.chat_id,'')='' then return new; end if;
  w:=(array['ئێكشەمبی','دووشەمبی','سێشەمبی','چارشەمبی','پێنجشەمبی','ئەینی','شەمبی'])[extract(dow from new.day)::int+1];
  perform net.http_post(url:='https://api.telegram.org/bot'||g.token||'/sendMessage',body:=jsonb_build_object('chat_id',g.chat_id,'text',
    case when tg_op='UPDATE' then '❌ ژڤان هاتە هەلوەشاندن' else '🔔 ژڤانەكێ نوی' end||E'\n\n👤 '||new.customer||E'\n📞 '||new.phone||E'\n✂️ '||new.service_name||E'\n📅 '||w||' '||to_char(new.day,'FMDD/FMMM')
    ||E'\n🕒 '||case when m>=(select min(open_min)+720 from public.hours where not closed) then m/60 else coalesce(nullif((m/60)%12,0),12) end||':'||lpad((m%60)::text,2,'0')||' ('||new.dur_min||' خولەك)'
    ||E'\n💵 '||to_char(new.price,'FM999,999,999')||' د.ع'||case when new.note<>'' then E'\n💬 '||new.note else '' end));
  return new;
exception when others then raise warning 'telegram: %',sqlerrm; return new;
end $$;
revoke execute on function public.notify_telegram() from public,anon,authenticated;
grant execute on function public.book(bigint[],date,int,text,text),public.my_bookings(uuid[]),public.cancel_booking(uuid,text) to anon,authenticated;

-- جهێ وێنەیێن سەرتراش بار دكەت
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('photos','photos',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
drop policy if exists "barber photos" on storage.objects;
create policy "barber photos" on storage.objects for insert to authenticated with check(bucket_id='photos' and public.is_admin());
commit;
notify pgrst,'reload schema';
select 'هاتە نویكرن ✅' as "ئەنجام";
