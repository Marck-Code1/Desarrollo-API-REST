const initialSodas = require("../data/sodas");

function createSodaRepository() {
  // Cada instancia mantiene su propia colección; las pruebas no comparten estado.
  const marcas = (initialSodas.marcas ?? []).map((marca) => ({ ...marca }));
  const sodas = initialSodas.map((soda) => ({ ...soda }));
  let nextId = Math.max(0, ...sodas.map((soda) => soda.id)) + 1;

  function hydrate(soda) {
    const marca =
      soda.marca_id != null
        ? (marcas.find((m) => m.id === soda.marca_id) ?? null)
        : null;
    return {
      ...soda,
      marca: marca ? { ...marca } : null,
    };
  }

  return {
    findAll(filters = {}) {
      const { tipo, sin_azucar, sabor, buscar, marca_id } =
        typeof filters === "string" ? { tipo: filters } : filters;

      return sodas
        .filter((soda) => {
          if (tipo && soda.tipo !== tipo) return false;
          if (typeof sin_azucar === "boolean" && soda.sin_azucar !== sin_azucar) {
            return false;
          }
          if (marca_id && soda.marca_id !== marca_id) return false;
          if (
            sabor &&
            !String(soda.sabor ?? "")
              .toLowerCase()
              .includes(sabor.toLowerCase())
          ) {
            return false;
          }
          if (buscar) {
            const term = buscar.toLowerCase();
            const haystack = `${soda.nombre} ${soda.sabor ?? ""} ${soda.descripcion ?? ""}`.toLowerCase();
            if (!haystack.includes(term)) return false;
          }
          return true;
        })
        .map(hydrate);
    },

    findById(id) {
      const soda = sodas.find((item) => item.id === id);
      return soda ? hydrate(soda) : null;
    },

    create(datos) {
      const soda = {
        id: nextId++,
        sabor: "Cola",
        presentacion_ml: 355,
        sin_azucar: false,
        marca_id: null,
        descripcion: null,
        ...datos,
      };
      sodas.push(soda);
      return hydrate(soda);
    },

    update(id, datos) {
      const index = sodas.findIndex((soda) => soda.id === id);
      if (index === -1) return null;

      sodas[index] = { ...sodas[index], ...datos };
      return hydrate(sodas[index]);
    },

    delete(id) {
      const index = sodas.findIndex((soda) => soda.id === id);
      if (index === -1) return false;

      sodas.splice(index, 1);
      return true;
    },

    findAllMarcas() {
      return marcas.map((marca) => ({ ...marca }));
    },
  };
}

module.exports = createSodaRepository;
