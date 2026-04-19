-- ============================================================
-- BiziPlan — Auth, Likes & Saved Plans
-- Ejecutar en Supabase SQL Editor DESPUÉS de schema.sql
-- ============================================================

-- -------------------------------------------------------
-- 1. Añadir likes_count a planes
-- -------------------------------------------------------
ALTER TABLE planes ADD COLUMN IF NOT EXISTS likes_count INTEGER NOT NULL DEFAULT 0;

-- -------------------------------------------------------
-- 2. Tabla likes
-- fingerprint identifica al usuario: 'user:{uuid}' o 'anon:{uuid}'
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS likes (
  plan_id     INTEGER NOT NULL REFERENCES planes(id) ON DELETE CASCADE,
  fingerprint TEXT    NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (plan_id, fingerprint)
);

-- -------------------------------------------------------
-- 3. Tabla saved_plans
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_plans (
  user_id    UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id    INTEGER NOT NULL REFERENCES planes(id)    ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, plan_id)
);

-- -------------------------------------------------------
-- 4. Row Level Security
-- -------------------------------------------------------
ALTER TABLE likes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_plans ENABLE ROW LEVEL SECURITY;

-- Likes: lectura pública, insertar para todos, borrar propio
CREATE POLICY "likes_select"
  ON likes FOR SELECT
  USING (true);

CREATE POLICY "likes_insert"
  ON likes FOR INSERT
  WITH CHECK (true);

-- Usuarios autenticados solo pueden borrar sus propios likes
CREATE POLICY "likes_delete_auth"
  ON likes FOR DELETE
  TO authenticated
  USING (fingerprint = 'user:' || auth.uid()::text);

-- Usuarios anónimos pueden borrar (el cliente controla su fingerprint)
CREATE POLICY "likes_delete_anon"
  ON likes FOR DELETE
  TO anon
  USING (true);

-- Saved plans: solo el usuario propietario
CREATE POLICY "saved_select"
  ON saved_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "saved_insert"
  ON saved_plans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "saved_delete"
  ON saved_plans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- -------------------------------------------------------
-- 5. Índices
-- -------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_likes_plan ON likes(plan_id);
CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_plans(user_id);

-- -------------------------------------------------------
-- 6. Trigger para mantener likes_count actualizado
-- -------------------------------------------------------
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE planes SET likes_count = likes_count + 1 WHERE id = NEW.plan_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE planes SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = OLD.plan_id;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS likes_count_trigger ON likes;
CREATE TRIGGER likes_count_trigger
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION update_likes_count();
