-- ============================================================
-- BiziPlan — Schema SQL
-- Ejecutar en Supabase SQL Editor ANTES de seed_planes.sql
-- ============================================================

-- -------------------------------------------------------
-- TABLAS
-- -------------------------------------------------------

CREATE TABLE IF NOT EXISTS categorias (
  id     SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS subcategorias (
  id           SERIAL PRIMARY KEY,
  nombre       TEXT NOT NULL,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
  UNIQUE (nombre, categoria_id)
);

CREATE TABLE IF NOT EXISTS planes (
  id              SERIAL PRIMARY KEY,
  nombre          TEXT NOT NULL,
  categoria_id    INTEGER NOT NULL REFERENCES categorias(id),
  subcategoria_id INTEGER NOT NULL REFERENCES subcategorias(id),
  territorio      TEXT NOT NULL CHECK (territorio IN ('Araba', 'Bizkaia', 'Gipuzkoa')),
  localidad       TEXT NOT NULL,
  personas_min    INTEGER NOT NULL,
  personas_max    INTEGER NOT NULL,
  presupuesto_min INTEGER NOT NULL,
  presupuesto_max INTEGER NOT NULL,
  coche           TEXT NOT NULL CHECK (coche IN ('Sí', 'No', 'Recomendable')),
  descripcion     TEXT NOT NULL,
  etiquetas       TEXT[] NOT NULL DEFAULT '{}',
  ubicacion_texto TEXT NOT NULL DEFAULT '',
  url_fotos       TEXT,
  url_mapa        TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------
-- ROW LEVEL SECURITY
-- -------------------------------------------------------

ALTER TABLE categorias    ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE planes        ENABLE ROW LEVEL SECURITY;

-- Lectura pública para anónimos y autenticados
CREATE POLICY "Lectura pública de categorias"
  ON categorias FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Lectura pública de subcategorias"
  ON subcategorias FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Lectura pública de planes"
  ON planes FOR SELECT
  TO anon, authenticated
  USING (true);

-- -------------------------------------------------------
-- ÍNDICES
-- -------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_planes_categoria    ON planes(categoria_id);
CREATE INDEX IF NOT EXISTS idx_planes_subcategoria ON planes(subcategoria_id);
CREATE INDEX IF NOT EXISTS idx_planes_territorio   ON planes(territorio);
CREATE INDEX IF NOT EXISTS idx_planes_coche        ON planes(coche);
CREATE INDEX IF NOT EXISTS idx_subcategorias_cat   ON subcategorias(categoria_id);
