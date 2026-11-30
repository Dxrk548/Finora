const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export const formatoMXN = (centavos: number) => formatoMoneda.format(centavos / 100);

export const pesosACentavos = (texto: string) => Math.round(Number.parseFloat(texto) * 100);

export const centavosAPesos = (centavos: number) => (centavos / 100).toFixed(2);

export function fechaISO(d: Date) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export const hoyISO = () => fechaISO(new Date());

export function inicioMes(desplazamiento = 0) {
  const hoy = new Date();
  return fechaISO(new Date(hoy.getFullYear(), hoy.getMonth() + desplazamiento, 1));
}

export function finMes(desplazamiento = 0) {
  const hoy = new Date();
  return fechaISO(new Date(hoy.getFullYear(), hoy.getMonth() + desplazamiento + 1, 0));
}

export function claveMes(desplazamiento: number) {
  return inicioMes(desplazamiento).slice(0, 7);
}

export function etiquetaMes(clave: string) {
  const [anio, mes] = clave.split('-').map(Number);
  const texto = new Date(anio, mes - 1, 1).toLocaleDateString('es-MX', { month: 'short' });
  return texto.replace('.', '');
}

export const CATEGORIAS: Record<string, string> = {
  alimentacion: 'Alimentación',
  transporte: 'Transporte',
  entretenimiento: 'Entretenimiento',
  educacion: 'Educación',
  salud: 'Salud',
  suscripciones: 'Suscripciones',
  inversiones: 'Inversiones',
  servicios: 'Servicios',
  otros: 'Otros'
};

export const METODOS: Record<string, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia'
};

export const nombreCategoria = (clave: string) => CATEGORIAS[clave] ?? clave;

export function fechaLegible(iso: string) {
  const [anio, mes, dia] = iso.split('-').map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
