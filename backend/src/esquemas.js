import { z } from 'zod';

export const CATEGORIAS = [
  'alimentacion',
  'transporte',
  'entretenimiento',
  'educacion',
  'salud',
  'suscripciones',
  'inversiones',
  'servicios',
  'otros'
];

export const METODOS_PAGO = ['efectivo', 'tarjeta', 'transferencia'];

const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((valor) => {
    const d = new Date(`${valor}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
  }, 'Fecha inválida');

export const esquemaRegistro = z
  .object({
    nombre: z.string().trim().min(1).max(80),
    correo: z.string().trim().toLowerCase().email().max(120),
    password: z.string().min(10).max(72)
  })
  .strict();

export const esquemaLogin = z
  .object({
    correo: z.string().trim().toLowerCase().email().max(120),
    password: z.string().min(1).max(72)
  })
  .strict();

export const esquemaTransaccion = z
  .object({
    tipo: z.enum(['ingreso', 'gasto']),
    categoria: z.enum(CATEGORIAS),
    monto: z.number().int().positive().max(100_000_000_00),
    descripcion: z.string().trim().max(200).default(''),
    fecha,
    metodo_pago: z.enum(METODOS_PAGO)
  })
  .strict();

export const esquemaConsulta = z.object({
  desde: fecha.optional(),
  hasta: fecha.optional(),
  limite: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().max(1000).optional()
});

export const esquemaRango = z.object({
  desde: fecha.optional(),
  hasta: fecha.optional()
});

export const esquemaId = z.string().regex(/^\d{4}-\d{2}-\d{2}#[0-9a-f-]{36}$/);
