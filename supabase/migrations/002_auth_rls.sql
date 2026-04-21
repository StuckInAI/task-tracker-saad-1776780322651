-- Drop existing anon policies and replace with authenticated-user policies
-- so that each user only sees and manages their own todos.

-- 1. Add user_id column to todos (references auth.users)
ALTER TABLE todos ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Drop old open anon policies
DROP POLICY IF EXISTS "todos_anon_select" ON todos;
DROP POLICY IF EXISTS "todos_anon_insert" ON todos;
DROP POLICY IF EXISTS "todos_anon_update" ON todos;
DROP POLICY IF EXISTS "todos_anon_delete" ON todos;

-- 3. Enable RLS (already enabled, but safe to repeat)
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- 4. Authenticated users can only see their own todos
CREATE POLICY "todos_select_own" ON todos
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 5. Authenticated users can insert their own todos
CREATE POLICY "todos_insert_own" ON todos
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 6. Authenticated users can update their own todos
CREATE POLICY "todos_update_own" ON todos
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 7. Authenticated users can delete their own todos
CREATE POLICY "todos_delete_own" ON todos
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
