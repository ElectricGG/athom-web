export enum TipoDeuda {
  Tarjeta = 1,
  Prestamo = 2,
  Persona = 3,
  Otra = 4
}

/** Cómo cuenta la deuda en los presupuestos (cada sol se cuenta una sola vez). */
export enum ModoDeuda {
  /** Las compras solo suben la deuda; el pago es el gasto. */
  SoloPagos = 1,
  /** Cada compra es un gasto en su categoría; el pago solo baja la deuda. */
  Detallado = 2
}

export enum TipoMovimientoDeuda {
  Compra = 1,
  Pago = 2,
  Interes = 3,
  Ajuste = 4
}

export interface Deuda {
  deudaId: number;
  nombre: string;
  tipo: TipoDeuda;
  modo: ModoDeuda;
  saldoInicial: number;
  saldo: number;
  limiteCredito: number | null;
  disponible: number | null;
  diaCorte: number | null;
  diaPago: number | null;
  proximoPago: string | null;
  categoriaId: number | null;
  categoriaNombre: string | null;
  pagadoMes: number;
  pagadoTotal: number;
  cargosMes: number;
  mesesParaTerminar: number | null;
  activa: boolean;
  fechaCreacion: string;
}

export interface MovimientoDeuda {
  movimientoDeudaId: number;
  tipo: TipoMovimientoDeuda;
  monto: number;
  efecto: number;
  fecha: string;
  descripcion: string | null;
  gastoRealId: number | null;
  categoriaNombre: string | null;
}

export interface DeudaDetalle {
  deuda: Deuda;
  movimientos: MovimientoDeuda[];
}

export interface GuardarDeudaRequest {
  nombre: string;
  tipo: TipoDeuda;
  modo: ModoDeuda;
  saldoInicial: number;
  limiteCredito: number | null;
  diaCorte: number | null;
  diaPago: number | null;
  categoriaId: number | null;
}

export interface ResultadoDeuda {
  mensaje: string;
  deuda: Deuda;
}
