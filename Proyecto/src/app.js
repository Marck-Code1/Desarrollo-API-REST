const path = require("node:path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const swaggerJsdoc = require("swagger-jsdoc");
const createSodaRepository = require("./repositories/soda.repository");
const createSodaRouter = require("./routes/soda.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

let scalarModule;
function getScalarModule() {
  scalarModule ??= import("@scalar/server-side-rendering").catch((err) => {
    scalarModule = undefined;
    throw err;
  });
  return scalarModule;
}

let scalarJsAsset;
async function getScalarJsAsset() {
  if (!scalarJsAsset) {
    const { getJsAsset } = await getScalarModule();
    scalarJsAsset = getJsAsset();
  }
  return scalarJsAsset;
}

function createApp({
  repository = createSodaRepository(),
  logging = true,
} = {}) {
  const app = express();

  const swaggerOptions = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "API de Sodas/Refrescos",
        version: "1.0.0",
        description: "Documentación de mis endpoints",
      },
      servers: [{ url: "/", description: "Servidor actual" }],
      tags: [
        { name: "Sodas", description: "Operaciones sobre sodas/refrescos" },
        { name: "Marcas", description: "Consulta de marcas registradas" },
      ],
      components: {
        schemas: {
          Marca: {
            type: "object",
            properties: {
              id: { type: "integer", example: 1 },
              nombre: { type: "string", example: "The Coca-Cola Company" },
              pais_origen: { type: "string", example: "Estados Unidos" },
              created_at: {
                type: "string",
                format: "date-time",
                nullable: true,
              },
            },
          },
          Soda: {
            type: "object",
            properties: {
              id: { type: "integer", example: 1 },
              nombre: { type: "string", example: "Coca Cola" },
              tipo: {
                type: "string",
                enum: ["normal", "de-sabor"],
                example: "normal",
              },
              marca_id: { type: "integer", nullable: true, example: 1 },
              sabor: { type: "string", example: "Cola" },
              presentacion_ml: { type: "integer", example: 355 },
              sin_azucar: { type: "boolean", example: false },
              descripcion: {
                type: "string",
                nullable: true,
                example: "Refresco de cola clásico original.",
              },
              created_at: {
                type: "string",
                format: "date-time",
                nullable: true,
              },
              updated_at: {
                type: "string",
                format: "date-time",
                nullable: true,
              },
              marca: {
                $ref: "#/components/schemas/Marca",
                nullable: true,
              },
            },
          },
          SodaInput: {
            type: "object",
            required: ["nombre", "tipo"],
            additionalProperties: false,
            properties: {
              nombre: {
                type: "string",
                minLength: 1,
                maxLength: 100,
                example: "Jarritos Mandarina",
              },
              tipo: {
                type: "string",
                enum: ["normal", "de-sabor"],
                example: "de-sabor",
              },
              marca_id: {
                type: "integer",
                minimum: 1,
                nullable: true,
                example: 4,
              },
              sabor: {
                type: "string",
                minLength: 1,
                maxLength: 80,
                example: "Mandarina",
              },
              presentacion_ml: {
                type: "integer",
                minimum: 1,
                maximum: 10000,
                example: 370,
              },
              sin_azucar: { type: "boolean", example: false },
              descripcion: {
                type: "string",
                nullable: true,
                maxLength: 500,
                example: "Soda mexicana sabor mandarina.",
              },
            },
          },
          SodaUpdate: {
            type: "object",
            minProperties: 1,
            additionalProperties: false,
            properties: {
              nombre: {
                type: "string",
                minLength: 1,
                maxLength: 100,
                example: "Pepsi",
              },
              tipo: {
                type: "string",
                enum: ["normal", "de-sabor"],
                example: "de-sabor",
              },
              marca_id: {
                type: "integer",
                minimum: 1,
                nullable: true,
                example: 2,
              },
              sabor: {
                type: "string",
                minLength: 1,
                maxLength: 80,
                example: "Cola",
              },
              presentacion_ml: {
                type: "integer",
                minimum: 1,
                maximum: 10000,
                example: 355,
              },
              sin_azucar: { type: "boolean", example: true },
              descripcion: {
                type: "string",
                nullable: true,
                maxLength: 500,
              },
            },
          },
          Error: {
            type: "object",
            properties: {
              error: {
                type: "object",
                properties: {
                  code: { type: "string", example: "SODA_NOT_FOUND" },
                  message: { type: "string", example: "Soda no encontrada." },
                },
              },
            },
          },
        },
      },
    },
    // Rutas absolutas para que Swagger encuentre los archivos sin importar
    // desde qué directorio se ejecute el servidor.
    apis: [
      path.join(__dirname, "routes", "soda.routes.js"),
      path.join(__dirname, "app.js"),
    ],
  };
  const swaggerSpec = swaggerJsdoc(swaggerOptions);

  // Scalar se renderiza en el servidor y se hidrata con un bundle local:
  // no se descarga nada desde CDN ni desde servicios externos.
  let docsPage;
  const getDocsPage = async () => {
    if (!docsPage) {
      const { renderApiReference } = await getScalarModule();
      docsPage = renderApiReference({
        pageTitle: "API de Sodas/Refrescos",
        cdn: process.env.VERCEL
          ? "https://cdn.jsdelivr.net/npm/@scalar/api-reference"
          : "/docs/scalar.js",
        config: {
          content: swaggerSpec,
          withDefaultFonts: false,
          // Oculta las funciones de la plataforma Scalar (Ask AI, Deploy, Share,
          // generar SDK, cliente de API y telemetría) para dejar solo la documentación.
          showDeveloperTools: "never",
          hideClientButton: true,
          agent: { disabled: true },
          mcp: { disabled: true },
          telemetry: false,
        },
      }).catch((err) => {
        // Permite reintentar en la siguiente petición si el render falló.
        docsPage = undefined;
        throw err;
      });
    }
    return docsPage;
  };

  app.get("/docs/scalar.js", async (req, res, next) => {
    try {
      res.type("application/javascript").send(await getScalarJsAsset());
    } catch (err) {
      next(err);
    }
  });

  app.get("/openapi.json", (req, res) => {
    res.json(swaggerSpec);
  });

  app.get("/docs", async (req, res, next) => {
    try {
      res.type("text/html").send(await getDocsPage());
    } catch (err) {
      next(err);
    }
  });

  app.disable("x-powered-by");
  app.use(cors());
  if (logging) app.use(morgan("dev"));
  app.use(express.json({ limit: "16kb" }));

  app.get("/", (req, res) => {
    res.json({ nombre: "API de sodas", version: "1.0.0", recurso: "/sodas" });
  });
  /**
   * @openapi
   * /test:
   *   get:
   *     summary: Retorna un hola mundo!
   *     responses:
   *       200:
   *         description: Mensaje devuelto con éxito.
   */
  app.get("/test", (req, res) => {
    res.json({ message: "Hola Mundo!" });
  });

  /**
   * @openapi
   * /sodas:
   *   get:
   *     tags: [Sodas]
   *     summary: Lista todas las sodas
   *     parameters:
   *       - in: query
   *         name: tipo
   *         required: false
   *         schema:
   *           type: string
   *           enum: [normal, de-sabor]
   *         description: Filtra las sodas por tipo.
   *       - in: query
   *         name: sin_azucar
   *         required: false
   *         schema:
   *           type: boolean
   *         description: Filtra sodas con o sin azúcar.
   *       - in: query
   *         name: sabor
   *         required: false
   *         schema:
   *           type: string
   *         description: Filtra por coincidencia parcial en el sabor.
   *       - in: query
   *         name: buscar
   *         required: false
   *         schema:
   *           type: string
   *         description: Busca texto en nombre, sabor o descripción.
   *       - in: query
   *         name: marca_id
   *         required: false
   *         schema:
   *           type: integer
   *           minimum: 1
   *         description: Filtra por identificador de marca.
   *     responses:
   *       200:
   *         description: Lista de sodas.
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Soda'
   *       400:
   *         description: Parámetros de consulta inválidos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *   post:
   *     tags: [Sodas]
   *     summary: Crea una soda
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/SodaInput'
   *     responses:
   *       201:
   *         description: Soda creada.
   *         headers:
   *           Location:
   *             schema:
   *               type: string
   *             description: URL de la soda creada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Soda'
   *       400:
   *         description: Cuerpo inválido.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       409:
   *         description: Soda duplicada (nombre y presentación).
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       415:
   *         description: El Content-Type debe ser application/json.
   */

  /**
   * @openapi
   * /sodas/{id}:
   *   parameters:
   *     - in: path
   *       name: id
   *       required: true
   *       schema:
   *         type: integer
   *         minimum: 1
   *       description: Id de la soda.
   *   get:
   *     tags: [Sodas]
   *     summary: Obtiene una soda por id
   *     responses:
   *       200:
   *         description: Soda encontrada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Soda'
   *       400:
   *         description: Id inválido.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Soda no encontrada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *   put:
   *     tags: [Sodas]
   *     summary: Reemplaza una soda por id
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/SodaInput'
   *     responses:
   *       200:
   *         description: Soda actualizada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Soda'
   *       400:
   *         description: Datos inválidos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Soda no encontrada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *   patch:
   *     tags: [Sodas]
   *     summary: Actualiza parcialmente una soda por id
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/SodaUpdate'
   *     responses:
   *       200:
   *         description: Soda actualizada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Soda'
   *       400:
   *         description: Datos inválidos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Soda no encontrada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *   delete:
   *     tags: [Sodas]
   *     summary: Elimina una soda por id
   *     responses:
   *       204:
   *         description: Soda eliminada.
   *       400:
   *         description: Id inválido.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Soda no encontrada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */

  /**
   * @openapi
   * /marcas:
   *   get:
   *     tags: [Marcas]
   *     summary: Lista todas las marcas de sodas
   *     responses:
   *       200:
   *         description: Lista de marcas.
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Marca'
   */
  app.get("/marcas", async (req, res) => {
    res.json(await repository.findAllMarcas());
  });

  app.use("/sodas", createSodaRouter(repository));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
