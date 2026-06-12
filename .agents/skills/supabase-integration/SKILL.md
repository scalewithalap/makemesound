---
name: supabase-integration
description: Guidelines and best practices for integrating Supabase DB, Auth, and RLS policies into this application.
---
# Supabase Integration Best Practices

This skill outlines secure and performant practices for interacting with Supabase inside this Next.js project.

## Core Rules & Security
1. **Always Enable RLS (Row Level Security)**: Every new table created in Supabase must have RLS enabled.
   ```sql
   ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
   ```
2. **Define Strict Policies**: Always scope policies to `auth.uid() = user_id` or equivalent user controls. Never leave a table open without policies.
3. **Use the Correct Client**:
   - For Server Components, Server Actions, and API Route Handlers: Use `createServerClient` or our server helper `createServer()` in `@/lib/supabase`.
   - For Admin operations (bypass RLS for internal system tasks): Use `createAdmin()` in `@/lib/supabase` which exposes the service role client.
   - For Client Components: Use `createBrowserClient` or `@/lib/supabase` client helpers.
4. **Leverage MCP Tools**:
   - Always check the `supabase` MCP server tool availability first before attempting to manually debug schema, run raw queries, or examine database tables.
   - Call `supabase/list_tables`, `supabase/list_migrations`, and `supabase/execute_sql` to perform schema checks.

## Performance
- Ensure every column referenced in the filters of your RLS policies (e.g., `user_id`) is properly indexed to prevent slow database queries.
- Prefer single SQL joins or views over nested client-side query calls to avoid N+1 querying issues.
