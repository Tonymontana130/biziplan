export interface Filters {
  personas: number | null
  territorio: string
  presupuesto_max: number | null
  coche: string
  categoria_id: number | null
  subcategoria_id: number | null
}

export const DEFAULT_FILTERS: Filters = {
  personas: null,
  territorio: 'Todos',
  presupuesto_max: null,
  coche: '',
  categoria_id: null,
  subcategoria_id: null,
}
