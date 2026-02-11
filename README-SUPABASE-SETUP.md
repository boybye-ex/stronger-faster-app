# Run the `user_schedule` Migration

**Before** the Rest Day Scheduler works, create the `user_schedule` table in Supabase.

1. Open your Supabase project: https://supabase.com/dashboard
2. Go to **SQL Editor**
3. Copy and paste the contents of `supabase/migrations/20250210000000_create_user_schedule.sql`
4. Click **Run**

Or copy this SQL directly:

```sql
CREATE TABLE IF NOT EXISTS user_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('workout', 'rest')),
  workout_plan_id UUID REFERENCES workout_plans(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, date)
);

ALTER TABLE user_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own schedule"
  ON user_schedule FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own schedule"
  ON user_schedule FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own schedule"
  ON user_schedule FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own schedule"
  ON user_schedule FOR DELETE
  USING (auth.uid() = user_id);
```
