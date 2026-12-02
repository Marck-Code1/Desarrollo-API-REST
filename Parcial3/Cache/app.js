import express from "express";
import redis from "redis";

const app = express();
const client = redis.createClient();
await client.connect();

app.get("/numero", async (req, res) => {
  const cacheado = await client.get("aleatorio");
  if (cacheado) {
    return res.json({ aleatorio: Number(cacheado), cacheado: true });
  }

  const aleatorio = Math.floor(Math.random() * 100);
  await client.set("aleatorio", aleatorio.toString(), { EX: 15 });

  res.json({ aleatorio, cacheado: false });
});

app.get("/cache", async (req, res) => {
  var cache = "cache" + Math.random().toString();
  var cachevalue = Math.random() * 100;
  await client.set(cache, cachevalue, { EX: 10 });
  res.json({ cache, cachevalue });
});

app.listen(3000, () => {
  console.log("Servidor en puerto 3000");
});
