export type Territorio = 'Araba' | 'Bizkaia' | 'Gipuzkoa'
export type OpcionCoche = 'Sí' | 'No' | 'Recomendable'
export type NombreCategoria = 'Escapada/Viajes' | 'Comer/Beber' | 'Deporte/Actividades' | 'Fiesta'

export interface Categoria {
  id: number
  nombre: NombreCategoria
}

export interface Subcategoria {
  id: number
  nombre: string
  categoria_id: number
}

export interface Plan {
  id: number
  nombre: string
  categoria_id: number
  subcategoria_id: number
  territorio: Territorio
  localidad: string
  personas_min: number
  personas_max: number
  presupuesto_min: number
  presupuesto_max: number
  coche: OpcionCoche
  descripcion: string
  etiquetas: string[]
  ubicacion_texto: string
  url_fotos: string | null
  url_mapa: string | null
  likes_count: number
  created_at: string
  categorias: Categoria
  subcategorias: Subcategoria
}
