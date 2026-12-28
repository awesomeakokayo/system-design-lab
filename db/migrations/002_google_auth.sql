-- Google sign-in: accounts created through Google have a Google subject id instead of a password.

ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub text;

CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_unique
  ON users (google_sub) WHERE google_sub IS NOT NULL;

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_account_fields;
ALTER TABLE users ADD CONSTRAINT users_account_fields CHECK (
  is_guest OR (email IS NOT NULL AND (password_hash IS NOT NULL OR google_sub IS NOT NULL))
);
