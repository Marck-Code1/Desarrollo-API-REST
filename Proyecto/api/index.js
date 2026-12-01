const createConfiguredApp = require("../src/bootstrap");

let cachedApp;

function getApp() {
  if (!cachedApp) {
    const { app } = createConfiguredApp();
    cachedApp = app;
  }
  return cachedApp;
}

module.exports = (req, res) => {
  try {
    return getApp()(req, res);
  } catch (err) {
    console.error("Error al inicializar la API en Vercel:", err);
    return res.status(500).json({
      error: {
        code: "FUNCTION_INIT_ERROR",
        message: err.message,
      },
    });
  }
};
