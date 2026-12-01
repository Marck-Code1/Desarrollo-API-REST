const { z } = require("zod");

const tipoSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.enum(["normal", "de-sabor"]));

const positiveIntFromString = z
  .string()
  .regex(/^[1-9]\d*$/, "El id debe ser un entero positivo.")
  .transform(Number)
  .pipe(z.number().int().positive());

const booleanFromString = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.enum(["true", "false"]))
  .transform((val) => val === "true");

const sodaSchema = z.strictObject({
  nombre: z.string().trim().min(1).max(100),
  tipo: tipoSchema,
  marca_id: z.number().int().positive().nullable().optional(),
  sabor: z.string().trim().min(1).max(80).optional(),
  presentacion_ml: z.number().int().positive().max(10000).optional(),
  sin_azucar: z.boolean().optional(),
  descripcion: z.string().trim().max(500).nullable().optional(),
});

const actualizarSodaSchema = sodaSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    message: "Debes enviar al menos un campo para actualizar.",
  });

const sodaParamsSchema = z.strictObject({
  id: positiveIntFromString,
});

const sodaQuerySchema = z.strictObject({
  tipo: tipoSchema.optional(),
  sin_azucar: booleanFromString.optional(),
  sabor: z.string().trim().min(1).max(80).optional(),
  buscar: z.string().trim().min(1).max(100).optional(),
  marca_id: positiveIntFromString.optional(),
});

module.exports = {
  sodaSchema,
  actualizarSodaSchema,
  sodaParamsSchema,
  sodaQuerySchema,
};
