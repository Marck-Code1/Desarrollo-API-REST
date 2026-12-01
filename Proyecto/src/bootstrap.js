const createApp = require("./app");
const loadEnv = require("./config/env");
const createSupabaseClient = require("./config/supabase");
const createSodaRepository = require("./repositories/soda.repository");
const createSupabaseSodaRepository = require("./repositories/soda.supabase.repository");

/**
 * Carga la configuración de entorno y construye la instancia de Express
 * conectada a Supabase (si está configurado) o al repositorio en memoria.
 */
function createConfiguredApp() {
  const config = loadEnv();
  const supabaseKey = config.SUPABASE_SECRET_KEY ?? config.SUPABASE_KEY;
  const useSupabase = Boolean(config.SUPABASE_URL && supabaseKey);
  const repository = useSupabase
    ? createSupabaseSodaRepository(
        createSupabaseClient({
          url: config.SUPABASE_URL,
          key: supabaseKey,
        }),
      )
    : createSodaRepository();

  const app = createApp({ repository });

  return { app, config, useSupabase };
}

module.exports = createConfiguredApp;
