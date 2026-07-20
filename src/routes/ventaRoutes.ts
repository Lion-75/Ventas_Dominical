import { Router } from "express";
import {
  crearVenta,
  obtenerVentas,
  obtenerVentaPorId,
  actualizarVenta,
  eliminarVenta,
} from "../controllers/ventaController";
import { autenticar, autorizar } from "../middlewares/auth";

const router = Router();

// Todas las rutas de ventas requieren autenticación
router.use(autenticar);

// Rutas que solo el administrador puede hacer
router.delete("/:id", autorizar(["administrador"]), eliminarVenta);

// El resto puede ser accedido por cualquier usuario autenticado
router.post("/", crearVenta);
router.get("/", obtenerVentas);
router.get("/:id", obtenerVentaPorId);
router.patch("/:id", actualizarVenta);

export default router;