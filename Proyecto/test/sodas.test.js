const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const createApp = require("../src/app");
const createSupabaseSodaRepository = require("../src/repositories/soda.supabase.repository");

let app;

beforeEach(() => {
  app = createApp({ logging: false });
});

test("GET /sodas devuelve una lista amplia de sodas con marca", async () => {
  const res = await request(app).get("/sodas").expect(200);

  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 40);

  for (const soda of res.body) {
    assert.equal(typeof soda.id, "number");
    assert.equal(typeof soda.nombre, "string");
    assert.ok(["normal", "de-sabor"].includes(soda.tipo));
    assert.equal(typeof soda.sabor, "string");
    assert.equal(typeof soda.presentacion_ml, "number");
    assert.equal(typeof soda.sin_azucar, "boolean");
  }
});

test("GET /sodas filtra correctamente por tipo normal", async () => {
  const res = await request(app)
    .get("/sodas")
    .query({ tipo: "normal" })
    .expect(200);

  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length > 0);
  assert.ok(res.body.every((soda) => soda.tipo === "normal"));
});

test("GET /sodas filtra correctamente por tipo de-sabor", async () => {
  const res = await request(app)
    .get("/sodas")
    .query({ tipo: "de-sabor" })
    .expect(200);

  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length > 0);
  assert.ok(res.body.every((soda) => soda.tipo === "de-sabor"));
});

test("GET /sodas normaliza el filtro y rechaza valores inválidos", async () => {
  const res = await request(app)
    .get("/sodas")
    .query({ tipo: " Normal " })
    .expect(200);

  assert.ok(res.body.every((soda) => soda.tipo === "normal"));

  const invalid = await request(app)
    .get("/sodas")
    .query({ tipo: "otro" })
    .expect(400);

  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");
});

test("GET /sodas soporta filtros por sin_azucar, sabor y buscar", async () => {
  const zero = await request(app)
    .get("/sodas")
    .query({ sin_azucar: "true" })
    .expect(200);
  assert.ok(zero.body.length > 0);
  assert.ok(zero.body.every((soda) => soda.sin_azucar === true));

  const jengibre = await request(app)
    .get("/sodas")
    .query({ sabor: "jengibre" })
    .expect(200);
  assert.ok(jengibre.body.length > 0);
  assert.ok(
    jengibre.body.every((soda) =>
      soda.sabor.toLowerCase().includes("jengibre"),
    ),
  );

  const ramune = await request(app)
    .get("/sodas")
    .query({ buscar: "japonesa" })
    .expect(200);
  assert.ok(ramune.body.some((soda) => soda.nombre.includes("Ramune")));
});

test("GET /marcas devuelve la lista de marcas", async () => {
  const res = await request(app).get("/marcas").expect(200);

  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 10);
  assert.equal(typeof res.body[0].nombre, "string");
  assert.equal(typeof res.body[0].pais_origen, "string");
});

test("POST, PATCH, PUT y DELETE /sodas funcionan correctamente", async () => {
  const created = await request(app)
    .post("/sodas")
    .send({
      nombre: "Jarritos Tutifruti",
      tipo: "de-sabor",
      marca_id: 4,
      sabor: "Tutifruti",
      presentacion_ml: 370,
      sin_azucar: false,
    })
    .expect(201);

  const id = created.body.id;
  assert.equal(created.body.nombre, "Jarritos Tutifruti");
  assert.equal(created.body.marca.nombre, "Novamex (Jarritos)");

  const patched = await request(app)
    .patch(`/sodas/${id}`)
    .send({ sin_azucar: true })
    .expect(200);
  assert.equal(patched.body.sin_azucar, true);

  const replaced = await request(app)
    .put(`/sodas/${id}`)
    .send({ nombre: "Jarritos Limón", tipo: "de-sabor" })
    .expect(200);
  assert.equal(replaced.body.nombre, "Jarritos Limón");

  await request(app).delete(`/sodas/${id}`).expect(204);
  await request(app).get(`/sodas/${id}`).expect(404);
});

test("createSupabaseSodaRepository construye consultas y normaliza marcas", async () => {
  const calls = [];
  const sampleRow = {
    id: 10,
    nombre: "Inca Kola",
    tipo: "de-sabor",
    marca_id: 8,
    sabor: "Hierba luisa",
    presentacion_ml: 355,
    sin_azucar: false,
    descripcion: "La bebida dorada del Perú.",
    marcas: { id: 8, nombre: "Corporación Lindley", pais_origen: "Perú" },
  };

  const mockBuilder = {
    select(sel) {
      calls.push(["select", sel]);
      return mockBuilder;
    },
    order(col, opts) {
      calls.push(["order", col, opts]);
      return mockBuilder;
    },
    eq(col, val) {
      calls.push(["eq", col, val]);
      return mockBuilder;
    },
    ilike(col, val) {
      calls.push(["ilike", col, val]);
      return mockBuilder;
    },
    or(expr) {
      calls.push(["or", expr]);
      return mockBuilder;
    },
    then(resolve) {
      return Promise.resolve({ data: [sampleRow], error: null }).then(resolve);
    },
  };

  const mockSupabase = {
    from(table) {
      calls.push(["from", table]);
      return mockBuilder;
    },
  };

  const repo = createSupabaseSodaRepository(mockSupabase);
  const rows = await repo.findAll({ tipo: "de-sabor", sin_azucar: false });

  assert.equal(rows.length, 1);
  assert.equal(rows[0].nombre, "Inca Kola");
  assert.equal(rows[0].marca.pais_origen, "Perú");
  assert.equal(rows[0].marcas, undefined);
  assert.ok(calls.some((c) => c[0] === "from" && c[1] === "sodas"));
  assert.ok(calls.some((c) => c[0] === "eq" && c[1] === "tipo" && c[2] === "de-sabor"));
});
