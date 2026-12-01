const ApiError = require("../errors/ApiError");

function sodaNotFound() {
  return new ApiError(404, "SODA_NOT_FOUND", "Soda no encontrada.");
}

function createSodaController(repository) {
  return {
    async list(req, res) {
      res.json(await repository.findAll(req.validated.query));
    },

    async getById(req, res) {
      const soda = await repository.findById(req.validated.params.id);
      if (!soda) throw sodaNotFound();
      res.json(soda);
    },

    async create(req, res) {
      const soda = await repository.create(req.validated.body);
      res.location(`/sodas/${soda.id}`).status(201).json(soda);
    },

    async update(req, res) {
      const soda = await repository.update(
        req.validated.params.id,
        req.validated.body,
      );
      if (!soda) throw sodaNotFound();
      res.json(soda);
    },

    async delete(req, res) {
      if (!(await repository.delete(req.validated.params.id))) {
        throw sodaNotFound();
      }
      res.status(204).end();
    },

    async listMarcas(req, res) {
      res.json(await repository.findAllMarcas());
    },
  };
}

module.exports = createSodaController;
