const ApiError = require("../errors/ApiError");

const SODA_SELECT =
  "id, nombre, tipo, marca_id, sabor, presentacion_ml, sin_azucar, descripcion, created_at, updated_at, marcas ( id, nombre, pais_origen )";

function normalizeSoda(row) {
  if (!row) return null;
  const { marcas, ...rest } = row;
  return {
    ...rest,
    marca: marcas ?? null,
  };
}

function handleSupabaseError(error) {
  if (!error) return;
  if (error.code === "23505") {
    throw new ApiError(
      409,
      "SODA_DUPLICATE",
      "Ya existe una soda con ese nombre y presentación.",
    );
  }
  if (error.code === "23503") {
    throw new ApiError(
      400,
      "INVALID_MARCA",
      "La marca especificada no existe.",
    );
  }
  throw new ApiError(500, "DATABASE_ERROR", error.message);
}

function createSupabaseSodaRepository(supabase) {
  return {
    async findAll(filters = {}) {
      const { tipo, sin_azucar, sabor, buscar, marca_id } =
        typeof filters === "string" ? { tipo: filters } : filters;

      let query = supabase
        .from("sodas")
        .select(SODA_SELECT)
        .order("id", { ascending: true });

      if (tipo) query = query.eq("tipo", tipo);
      if (typeof sin_azucar === "boolean") {
        query = query.eq("sin_azucar", sin_azucar);
      }
      if (marca_id) query = query.eq("marca_id", marca_id);
      if (sabor) query = query.ilike("sabor", `%${sabor}%`);
      if (buscar) {
        query = query.or(
          `nombre.ilike.%${buscar}%,sabor.ilike.%${buscar}%,descripcion.ilike.%${buscar}%`,
        );
      }

      const { data, error } = await query;
      handleSupabaseError(error);
      return (data ?? []).map(normalizeSoda);
    },

    async findById(id) {
      const { data, error } = await supabase
        .from("sodas")
        .select(SODA_SELECT)
        .eq("id", id)
        .maybeSingle();

      handleSupabaseError(error);
      return normalizeSoda(data);
    },

    async create(datos) {
      const { data, error } = await supabase
        .from("sodas")
        .insert(datos)
        .select(SODA_SELECT)
        .single();

      handleSupabaseError(error);
      return normalizeSoda(data);
    },

    async update(id, datos) {
      const { data, error } = await supabase
        .from("sodas")
        .update(datos)
        .eq("id", id)
        .select(SODA_SELECT)
        .maybeSingle();

      handleSupabaseError(error);
      return normalizeSoda(data);
    },

    async delete(id) {
      const { data, error } = await supabase
        .from("sodas")
        .delete()
        .eq("id", id)
        .select("id")
        .maybeSingle();

      handleSupabaseError(error);
      return Boolean(data);
    },

    async findAllMarcas() {
      const { data, error } = await supabase
        .from("marcas")
        .select("id, nombre, pais_origen, created_at")
        .order("id", { ascending: true });

      handleSupabaseError(error);
      return data ?? [];
    },
  };
}

module.exports = createSupabaseSodaRepository;
