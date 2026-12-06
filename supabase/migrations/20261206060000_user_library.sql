begin;

create extension if not exists pg_trgm with schema extensions;

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 120 and name = trim(name)),
  unique (owner_id, id)
);
create unique index collection_owner_name on public.collections (owner_id, lower(name));

create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  collection_id uuid,
  title text not null check (length(trim(title)) between 1 and 120),
  description text not null default '' check (length(description) <= 350),
  type text not null check (type in ('command', 'snippet', 'note', 'link', 'skill')),
  content text check (length(content) <= 20000),
  language text check (length(trim(language)) between 1 and 40),
  url text check (length(url) <= 2048 and url ~* '^https?://[^/[:space:]]+[^[:space:]]*$'),
  status text check (status in ('to-learn', 'learning', 'done')),
  favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  used_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (owner_id, id),
  foreign key (owner_id, collection_id) references public.collections (owner_id, id)
    on delete set null (collection_id),
  check ((type in ('command', 'snippet', 'note')) = (content is not null and length(trim(content)) > 0)),
  check ((type = 'snippet') = (language is not null)),
  check ((type = 'link') = (url is not null)),
  check ((type = 'skill') = (status is not null))
);
create index item_collection on public.items (owner_id, collection_id);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 32 and name = trim(name)),
  name_key text generated always as (lower(name)) stored,
  unique (owner_id, id),
  unique (owner_id, name_key)
);

create table public.item_tags (
  owner_id uuid not null default auth.uid(),
  item_id uuid not null,
  tag_id uuid not null,
  removed_at timestamptz,
  primary key (owner_id, item_id, tag_id),
  foreign key (owner_id, item_id) references public.items (owner_id, id) on delete cascade,
  foreign key (owner_id, tag_id) references public.tags (owner_id, id) on delete cascade
);
create index item_tags_by_tag on public.item_tags (owner_id, tag_id);

alter table public.items enable row level security;
alter table public.collections enable row level security;
alter table public.tags enable row level security;
alter table public.item_tags enable row level security;

create policy own_items on public.items for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_collections on public.collections for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_tags on public.tags for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy own_item_tags on public.item_tags for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create view public.library_items with (security_invoker = true) as
  select i.*, coalesce(
    (select array_agg(t.name order by t.name_key)
     from public.item_tags as link
     join public.tags as t on t.owner_id = link.owner_id and t.id = link.tag_id
     where link.owner_id = i.owner_id and link.item_id = i.id and link.removed_at is null),
    '{}'::text[]
  ) as tags
  from public.items as i
  where i.deleted_at is null;

create view public.library_tags with (security_invoker = true) as
  select t.name_key as id, t.name from public.tags as t
  where exists (
    select from public.item_tags as link
    join public.items as i on i.owner_id = link.owner_id and i.id = link.item_id
    where link.owner_id = t.owner_id and link.tag_id = t.id
      and link.removed_at is null and i.deleted_at is null
  );

create function public.save_library_item(item_key uuid, payload jsonb, tag_names text[])
returns setof public.library_items
language plpgsql security invoker set search_path = ''
as $$
declare
  current_owner uuid := auth.uid();
  current_item uuid;
  current_tag uuid;
  tag_name text;
  requested_keys text[];
begin
  if current_owner is null then
    raise insufficient_privilege;
  end if;
  if cardinality(tag_names) > 12 or exists (
    select from unnest(tag_names) as entry(name)
    where entry.name is null or length(trim(entry.name)) not between 1 and 32
  ) then
    raise check_violation using message = 'Invalid tags';
  end if;

  if item_key is null then
    insert into public.items (owner_id, collection_id, title, description, type, content, language, url, status)
    values (current_owner, (payload->>'collection_id')::uuid, payload->>'title', payload->>'description',
            payload->>'type', payload->>'content', payload->>'language', payload->>'url', payload->>'status')
    returning id into current_item;
  else
    update public.items
    set collection_id = (payload->>'collection_id')::uuid, title = payload->>'title',
        description = payload->>'description', type = payload->>'type', content = payload->>'content',
        language = payload->>'language', url = payload->>'url', status = payload->>'status',
        updated_at = now(), used_at = now()
    where owner_id = current_owner and id = item_key and deleted_at is null
    returning id into current_item;
  end if;
  if current_item is null then
    return;
  end if;

  select coalesce(array_agg(distinct lower(trim(name))), '{}'::text[]) into requested_keys
  from unnest(tag_names) as entry(name);

  update public.item_tags as link set removed_at = now()
  from public.tags as t
  where link.owner_id = current_owner and link.item_id = current_item
    and t.owner_id = link.owner_id and t.id = link.tag_id and link.removed_at is null
    and not (t.name_key = any(requested_keys));

  for tag_name in select min(trim(name)) from unnest(tag_names) as entry(name)
    group by lower(trim(name)) order by lower(trim(name))
  loop
    insert into public.tags as t (owner_id, name) values (current_owner, tag_name)
      on conflict (owner_id, name_key) do update set name = t.name
      returning id into current_tag;
    insert into public.item_tags (owner_id, item_id, tag_id) values (current_owner, current_item, current_tag)
      on conflict (owner_id, item_id, tag_id) do update set removed_at = null;
  end loop;

  return query select * from public.library_items where owner_id = current_owner and id = current_item;
end
$$;

create function public.find_library_items(term text, item_type text, result_limit integer)
returns setof public.library_items
language sql stable security invoker set search_path = ''
as $$
  select i.*
  from public.library_items i
  cross join lateral (
    select lower(concat_ws(' ', i.title, i.description, i.content, i.language,
                           i.url, i.status, array_to_string(i.tags, ' '))) as value
  ) as haystack
  cross join lateral (select left(lower(trim(coalesce(term, ''))), 160) as value) as query
  where (item_type is null or i.type = item_type)
    and (query.value = '' or strpos(haystack.value, query.value) > 0
         or (length(query.value) >= 4 and extensions.word_similarity(query.value, haystack.value) >= 0.44))
  order by (strpos(haystack.value, query.value) > 0) desc,
    extensions.word_similarity(query.value, haystack.value) desc, i.used_at desc, i.id
  limit greatest(1, least(100, coalesce(result_limit, 20)))
$$;

revoke all on public.items, public.collections, public.tags, public.item_tags, public.library_items, public.library_tags
  from public, anon, authenticated;
grant select, insert, update, delete on public.items, public.collections, public.tags, public.item_tags to authenticated;
grant select on public.library_items, public.library_tags to authenticated;

revoke execute on function public.find_library_items(text, text, integer), public.save_library_item(uuid, jsonb, text[])
  from public, anon, authenticated;
grant execute on function public.find_library_items(text, text, integer), public.save_library_item(uuid, jsonb, text[])
  to authenticated;

commit;
