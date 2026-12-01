/** Una página de resultados del API: elementos de la página y total que coincide con el filtro. */
export interface Pagina<T> {
  items: T[];
  total: number;
  pagina: number;
  tamano: number;
}
