import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Product } from "../types/products.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ProductManager {
  private path: string;

  constructor(path: string) {
    this.path = resolve(__dirname, path);
    this.initStorage();
  }

  private async initStorage(): Promise<void> {
    const dir = dirname(this.path);

    await mkdir(dir, { recursive: true });

    try {
      await writeFile(this.path, "[]", { flag: "wx" });
    } catch (error: any) {
      if (error.code !== "EEXIST") {
        throw error;
      }
    }
  }

  async addProduct(product: Omit<Product, "id">) {
    const products = await this.getProducts();
    const id = crypto.randomUUID();
    const newProduct = {
      id,
      ...product,
    };

    try {
      const dataToUpload = [...products, newProduct];
      await writeFile(this.path, JSON.stringify(dataToUpload), "utf-8");
    } catch (error: any) {
      console.log(error);
      throw new Error(
        `Ha ocurrido el siguiente error al crear un producto: ${error}`
      );
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const content = await readFile(this.path, "utf-8");
      return JSON.parse(content);
    } catch (error) {
      console.log(error);
      throw new Error(
        `Ha ocurrido el siguiente error al obtener los productos: ${error}`
      );
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    try {
      const content = await readFile(this.path, "utf-8");
      const products = JSON.parse(content);

      const productById = products.find((prod: Product) => prod.id === id);

      if (!productById) {
        return null;
      }

      return productById;
    } catch (error) {
      console.log(error);
      throw new Error(`No se econtró un producto con ese ID": ${error}`);
    }
  }

  async updateProduct(
    id: string,
    product: Omit<Product, "id">
  ): Promise<Product> {
    try {
      const content = await readFile(this.path, "utf-8");
      const products = JSON.parse(content);
      const productToUpdate = products.find((prod: Product) => prod.id === id);

      if (!productToUpdate) {
        throw new Error("No se ha encontrado un producto con ese ID");
      }
      const idx = products.findIndex((prod) => prod.id === id);
      const updatedProduct = { id, ...product };
      products.splice(idx, 1, updatedProduct);
      await writeFile(this.path, JSON.stringify(products), "utf-8");

      return updatedProduct;
    } catch (error) {
      console.log(error);
      throw new Error(
        `Ha ocurrido el siguiente error al actualizar el producto ${id}: ${error}`
      );
    }
  }

  async deleteProduct(id: string) {
    try {
      const content = await readFile(this.path, "utf-8");
      const products = JSON.parse(content);
      const productToDelete = products.find((prod: Product) => prod.id === id);

      if (!productToDelete) {
        throw new Error("No se ha encontrado un producto con ese ID");
      }

      const idx = products.findIndex((prod: Product) => prod.id === id);
      products.splice(idx, 1);
      await writeFile(this.path, JSON.stringify(products), "utf-8");
    } catch (error) {
      console.log(error);
      throw new Error(
        `Ha ocurrido el siguiente error al eliminar el producto ${id}: ${error}`
      );
    }
  }
}

export const productManager = new ProductManager(
  "../../products/products.json"
);
