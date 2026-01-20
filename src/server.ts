import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { productManager } from "./classes/productManager.js";

/* Configuración incial */
const PORT = 3000;
const app = express();

app.use(express.json({ limit: "1mb" }));
/* Permite que el servidor pueda interpretar mejor los datos complejos que viajen
desde la url, y mapearlos correctamente en el req.query */
app.use(express.urlencoded({ extended: true }));

/* Logger */
app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});

/* Endpoints */
app.get("/products", async (req, res) => {
  const { limit } = req.query;

  const products = await productManager.getProducts();
  if (!products) {
    return res
      .status(404)
      .send({ error: "No se han podido obtener los productos" });
  }

  if (!limit || isNaN(Number(limit)) || Number(limit) < 1) {
    return res.status(200).send({ products });
  }

  return res.status(200).send({ products: products.slice(0, Number(limit)) });
});

app.get("/products/:prodId", async (req, res) => {
  const { prodId } = req.params;
  const product = await productManager.getProductById(prodId);
  if (!product) {
    return res.status(404).send({ error: "No existe producto con ese ID" });
  }
  return res.status(200).send(product);
});

/* Not Found */
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

/* Error Handling */
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

/* Server Listening */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
