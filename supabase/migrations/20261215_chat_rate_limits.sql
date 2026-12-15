-- Applied to the MyPortfolio project on 2026-12-15.
-- Durable rate limits for the public chat endpoint, shared by every Vercel instance.
create table if not exists public.chat_rate_limits (
  bucket text primary key,
  count integer not null,
  expires_at timestamptz not null
);
alter table public.chat_rate_limits enable row level security;
revoke all on public.chat_rate_limits from anon, authenticated;

-- Counts one chat request for a client (a hashed IP) and says whether it is allowed.
-- Limits live here, not in the caller, so a caller cannot raise them.
create or replace function public.consume_chat_quota(p_client text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  now_ts timestamptz := now();
  minute_key text := to_char(now_ts at time zone 'UTC', 'YYYYMMDDHH24MI');
  day_key text := to_char(now_ts at time zone 'UTC', 'YYYYMMDD');
  per_minute constant int := 10;
  per_day constant int := 60;
  global_per_day constant int := 600;
  c_min int; c_day int; c_global int;
begin
  if p_client is null or p_client !~ '^[a-f0-9]{16,64}$' then
    raise exception 'invalid client id';
  end if;

  delete from chat_rate_limits where expires_at < now_ts;

  insert into chat_rate_limits values ('m:' || p_client || ':' || minute_key, 1, now_ts + interval '2 minutes')
  on conflict (bucket) do update set count = chat_rate_limits.count + 1
  returning count into c_min;

  insert into chat_rate_limits values ('d:' || p_client || ':' || day_key, 1, now_ts + interval '2 days')
  on conflict (bucket) do update set count = chat_rate_limits.count + 1
  returning count into c_day;

  insert into chat_rate_limits values ('g:' || day_key, 1, now_ts + interval '2 days')
  on conflict (bucket) do update set count = chat_rate_limits.count + 1
  returning count into c_global;

  return jsonb_build_object(
    'allowed', c_min <= per_minute and c_day <= per_day and c_global <= global_per_day,
    'reason', case
      when c_global > global_per_day then 'global_daily'
      when c_day > per_day then 'client_daily'
      when c_min > per_minute then 'client_minute'
      else null end,
    'retry_after', case
      when c_global > global_per_day or c_day > per_day
        then extract(epoch from (date_trunc('day', now_ts at time zone 'UTC') + interval '1 day') - (now_ts at time zone 'UTC'))::int
      when c_min > per_minute then 60 - extract(second from now_ts)::int
      else 0 end
  );
end;
$$;

revoke all on function public.consume_chat_quota(text) from public, anon, authenticated;
grant execute on function public.consume_chat_quota(text) to anon;
