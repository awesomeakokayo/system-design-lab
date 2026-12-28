-- System Design Lab — initial schema
-- All user-owned rows are scoped by user_id and accessed through server-side session checks.

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  name text,
  password_hash text,
  is_guest boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_account_fields CHECK (
    is_guest OR (email IS NOT NULL AND password_hash IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
  ON users (lower(email)) WHERE email IS NOT NULL;

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions (expires_at);

CREATE TABLE IF NOT EXISTS profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  experience_level text,
  diagnostic_score integer,
  diagnostic_total integer,
  starting_level text,
  goal text,
  daily_minutes integer NOT NULL DEFAULT 35,
  onboarding_completed boolean NOT NULL DEFAULT false,
  onboarding_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS modules (
  id text PRIMARY KEY,
  week integer NOT NULL,
  position integer NOT NULL,
  title text NOT NULL,
  subtitle text NOT NULL,
  goal text NOT NULL,
  estimated_minutes integer NOT NULL DEFAULT 140
);

CREATE TABLE IF NOT EXISTS lessons (
  id text PRIMARY KEY,
  module_id text NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  position integer NOT NULL,
  title text NOT NULL,
  objective text NOT NULL,
  estimated_minutes integer NOT NULL DEFAULT 35,
  difficulty text NOT NULL DEFAULT 'foundation',
  kind text NOT NULL DEFAULT 'standard',
  content_version integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS lessons_module_idx ON lessons (module_id, position);

CREATE TABLE IF NOT EXISTS concepts (
  id text PRIMARY KEY,
  module_id text NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  lesson_id text REFERENCES lessons(id) ON DELETE SET NULL,
  name text NOT NULL,
  summary text NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_concepts (
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  concept_id text NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (lesson_id, concept_id)
);

CREATE TABLE IF NOT EXISTS lesson_prerequisites (
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prerequisite_lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  PRIMARY KEY (lesson_id, prerequisite_lesson_id)
);

CREATE TABLE IF NOT EXISTS questions (
  id text PRIMARY KEY,
  lesson_id text REFERENCES lessons(id) ON DELETE CASCADE,
  concept_id text NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  type text NOT NULL,
  prompt text NOT NULL,
  options jsonb,
  correct jsonb,
  explanation jsonb NOT NULL,
  difficulty integer NOT NULL DEFAULT 2,
  position integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  current_stage integer NOT NULL DEFAULT 1,
  completed_stages integer[] NOT NULL DEFAULT '{}',
  started_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  time_spent_seconds integer NOT NULL DEFAULT 0,
  test_out boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS lesson_progress_user_status_idx ON lesson_progress (user_id, status);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id text,
  question_id text,
  concept_id text,
  answer jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_correct boolean,
  score real,
  attempt_kind text NOT NULL DEFAULT 'knowledge_check',
  confidence text,
  feedback jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quiz_attempts_user_created_idx ON quiz_attempts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS quiz_attempts_user_concept_idx ON quiz_attempts (user_id, concept_id);

CREATE TABLE IF NOT EXISTS concept_mastery (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id text NOT NULL,
  state text NOT NULL DEFAULT 'learning' CHECK (state IN ('not_introduced', 'learning', 'practising', 'developing', 'demonstrated', 'needs_revision')),
  strength real NOT NULL DEFAULT 0,
  evidence_count integer NOT NULL DEFAULT 0,
  correct_count integer NOT NULL DEFAULT 0,
  application_correct integer NOT NULL DEFAULT 0,
  recall_successes integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  last_evidence_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, concept_id)
);

CREATE TABLE IF NOT EXISTS review_schedule (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id text NOT NULL,
  due_at timestamptz NOT NULL,
  interval_days real NOT NULL DEFAULT 1,
  ease real NOT NULL DEFAULT 2.5,
  repetitions integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  last_grade integer,
  last_reviewed_at timestamptz,
  review_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, concept_id)
);
CREATE INDEX IF NOT EXISTS review_schedule_due_idx ON review_schedule (user_id, due_at);

CREATE TABLE IF NOT EXISTS review_history (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id text NOT NULL,
  grade integer NOT NULL CHECK (grade BETWEEN 1 AND 4),
  previous_interval_days real NOT NULL,
  new_interval_days real NOT NULL,
  ease real NOT NULL,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS review_history_user_idx ON review_history (user_id, reviewed_at DESC);

CREATE TABLE IF NOT EXISTS simulation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  simulation_id text NOT NULL,
  score integer,
  passed boolean,
  summary text,
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS simulation_attempts_user_idx ON simulation_attempts (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS interview_scenarios (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  difficulty text NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 35,
  prompt text NOT NULL,
  content jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scenario_id text NOT NULL REFERENCES interview_scenarios(id),
  mode text NOT NULL CHECK (mode IN ('untimed', 'guided', 'timed', 'weakness')),
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  current_step integer NOT NULL DEFAULT 0,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  duration_seconds integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS interview_sessions_user_idx ON interview_sessions (user_id, started_at DESC);

CREATE TABLE IF NOT EXISTS interview_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scenario_id text NOT NULL,
  competency_scores jsonb NOT NULL,
  overall_score real NOT NULL,
  level text NOT NULL,
  feedback jsonb NOT NULL,
  source text NOT NULL DEFAULT 'deterministic',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS interview_assessments_user_idx ON interview_assessments (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS model_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  model_id text NOT NULL,
  display_name text NOT NULL,
  input_per_million numeric(14,6),
  cached_input_per_million numeric(14,6),
  output_per_million numeric(14,6),
  cache_write_per_million numeric(14,6),
  other_charges jsonb NOT NULL DEFAULT '[]'::jsonb,
  currency text NOT NULL DEFAULT 'USD',
  effective_date date,
  source_url text,
  notes text,
  is_verified boolean NOT NULL DEFAULT false,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, model_id, effective_date)
);

CREATE TABLE IF NOT EXISTS ai_usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  provider text NOT NULL,
  model_id text NOT NULL,
  request_id text,
  feature text NOT NULL,
  input_tokens integer,
  output_tokens integer,
  cached_input_tokens integer,
  cache_creation_tokens integer,
  reasoning_tokens integer,
  tool_tokens integer,
  latency_ms integer,
  retry_count integer NOT NULL DEFAULT 0,
  estimated_cost numeric(14,6),
  provider_reported_cost numeric(14,6),
  pricing_version text,
  pricing_snapshot jsonb,
  status text NOT NULL DEFAULT 'success',
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_usage_user_created_idx ON ai_usage_events (user_id, created_at DESC);

-- Demo/reference pricing rows are intentionally seeded with is_verified = false and must be
-- checked against the linked official source before being treated as current prices.
