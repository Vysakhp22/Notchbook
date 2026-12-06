select c.relname as table_name, c.relrowsecurity as rls_enabled,
       coalesce(p.roles::text, '') as policy_roles, p.cmd,
       p.qual as using_policy, p.with_check,
       has_table_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER') as anon_has_access
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p on p.schemaname = n.nspname and p.tablename = c.relname
where n.nspname = 'public' and c.relkind in ('r', 'p')
order by table_name, p.policyname;

select routine_name, privilege_type, grantee
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name in ('save_library_item', 'find_library_items')
  and grantee in ('PUBLIC', 'anon', 'authenticated')
order by routine_name, grantee;

select name as view_name,
       has_table_privilege('anon', 'public.' || name, 'SELECT, INSERT, UPDATE, DELETE') as anon_has_access
from (values ('library_items'), ('library_tags')) as views(name)
order by name;

select signature as routine,
       has_function_privilege('anon', signature, 'EXECUTE') as anon_can_execute
from (values ('public.find_library_items(text,text,integer)'),
             ('public.save_library_item(uuid,jsonb,text[])')) as routines(signature)
order by signature;
