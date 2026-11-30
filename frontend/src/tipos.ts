export type Tipo = 'ingreso' | 'gasto';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
}

export interface Movimiento {
  id: string;
  tipo: Tipo;
  categoria: string;
  fecha: string;
  metodo_pago: string;
  integro: boolean;
  monto?: number;
  descripcion?: string;
}

export interface DatosMovimiento {
  tipo: Tipo;
  categoria: string;
  monto: number;
  descripcion: string;
  fecha: string;
  metodo_pago: string;
}

export interface PaginaMovimientos {
  items: Movimiento[];
  siguiente: string | null;
}

export interface Estadisticas {
  ingresos: number;
  gastos: number;
  balance: number;
  porCategoria: Record<string, number>;
  porMes: Record<string, { ingresos: number; gastos: number }>;
  registros: number;
  alterados: number;
}
