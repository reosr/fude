-- Opt in to Data API access for future application objects.
-- This changes defaults only for objects created by postgres; existing
-- objects are unaffected. Explicitly grant access in each application
-- migration after enabling RLS and defining owner-scoped policies.

begin;

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated, service_role;

-- PostgreSQL grants EXECUTE on newly-created functions to PUBLIC by default.
-- This global revoke is required because a schema-specific revoke cannot
-- remove the global PUBLIC function default.
alter default privileges for role postgres
  revoke execute on functions from public;

commit;
