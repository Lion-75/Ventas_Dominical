console.log("Iniciando servidor...");
import express from "express";
import ventaRoutes from "./routes/ventaRoutes";
import authRoutes from "./routes/authRoutes";

const app = express();
const port = 3000;

app.use(express.json());

// Rutas públicas (autenticación)
app.use("/auth", authRoutes);

// Rutas protegidas (CRUD de ventas)
app.use("/api/ventas", ventaRoutes);

app.get("/", (req, res) => {
  res.send("Ventas Dominical API funcionando");
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});