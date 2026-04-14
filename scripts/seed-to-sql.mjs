// Generates SQL seed file from planes.json
// Usage: node scripts/seed-to-sql.mjs > seed_planes.sql
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const planes = JSON.parse(readFileSync(join(__dirname, '../src/data/planes.json'), 'utf8'))

const esc = (s) => (s == null ? '' : String(s).replace(/'/g, "''"))

// Extract unique categorías and subcategorías
const categorias = [...new Set(planes.map((p) => p.categoria))]
const subcats = [
  ...new Map(planes.map((p) => [p.subcategoria, p.categoria])).entries(),
]

let sql = ''

// 1. Categorías
sql += '-- Categorías\n'
for (const cat of categorias) {
  sql += `INSERT INTO categorias (nombre) VALUES ('${esc(cat)}') ON CONFLICT (nombre) DO NOTHING;\n`
}

sql += '\n-- Subcategorías\n'
for (const [sub, cat] of subcats) {
  sql += `INSERT INTO subcategorias (nombre, categoria_id) SELECT '${esc(sub)}', id FROM categorias WHERE nombre = '${esc(cat)}' ON CONFLICT DO NOTHING;\n`
}

sql += '\n-- Planes\n'
for (const p of planes) {
  const etiquetas = Array.isArray(p.etiquetas)
    ? `ARRAY[${p.etiquetas.map((e) => `'${esc(e)}'`).join(',')}]`
    : `ARRAY[]::text[]`

  sql += `INSERT INTO planes (nombre, categoria_id, subcategoria_id, territorio, localidad, personas_min, personas_max, presupuesto_min, presupuesto_max, coche, descripcion, etiquetas, ubicacion_texto, url_fotos, url_mapa) VALUES (`
  sql += `'${esc(p.nombre)}', `
  sql += `(SELECT id FROM categorias WHERE nombre = '${esc(p.categoria)}'), `
  sql += `(SELECT id FROM subcategorias WHERE nombre = '${esc(p.subcategoria)}'), `
  sql += `'${esc(p.territorio)}', `
  sql += `'${esc(p.localidad)}', `
  sql += `${p.personas_min}, ${p.personas_max}, `
  sql += `${p.presupuesto_min}, ${p.presupuesto_max}, `
  sql += `'${esc(p.coche)}', `
  sql += `'${esc(p.descripcion)}', `
  sql += `${etiquetas}, `
  sql += `'${esc(p.ubicacion_texto)}', `
  sql += p.url_fotos ? `'${esc(p.url_fotos)}'` : 'NULL'
  sql += ', '
  sql += p.url_mapa ? `'${esc(p.url_mapa)}'` : 'NULL'
  sql += `);\n`
}

process.stdout.write(sql)
