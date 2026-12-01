const fs = require("node:fs");
const path = require("node:path");

async function main() {
  const { getJsAsset } = await import("@scalar/server-side-rendering");
  const targetDir = path.resolve(__dirname, "..", "public", "docs");
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, "scalar.js"), getJsAsset(), "utf8");
  console.log("Scalar JS copiado a public/docs/scalar.js");
}

main().catch((err) => {
  console.error("Error copiando Scalar JS:", err);
  process.exitCode = 1;
});
