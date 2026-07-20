import { Request, Response } from "express";
import prisma from "../prisma";

// Helper para convertir ID a número
const getId = (id: any): number | null => {
  const num = Number(id);
  return isNaN(num) ? null : num;
};

// Crear una nueva venta
export const crearVenta = async (req: Request, res: Response) => {
  try {
    const { clienteId, platoId, precioFinal, estadoPago } = req.body;

    // Validar campos
    if (!clienteId || !platoId || !precioFinal) {
      return res.status(400).json({
        exito: false,
        mensaje: "Faltan campos obligatorios: clienteId, platoId, precioFinal",
      });
    }

    if (precioFinal <= 0) {
      return res.status(422).json({
        exito: false,
        mensaje: "El precio final debe ser mayor a 0",
      });
    }

    const clienteIdNum = getId(clienteId);
    const platoIdNum = getId(platoId);
    if (clienteIdNum === null || platoIdNum === null) {
      return res.status(400).json({
        exito: false,
        mensaje: "ID de cliente o plato inválido",
      });
    }

    // Verificar existencia
    const cliente = await prisma.cliente.findUnique({
      where: { id: clienteIdNum },
    });
    if (!cliente) {
      return res.status(404).json({
        exito: false,
        mensaje: "Cliente no encontrado",
      });
    }

    const plato = await prisma.plato.findUnique({
      where: { id: platoIdNum },
    });
    if (!plato) {
      return res.status(404).json({
        exito: false,
        mensaje: "Plato no encontrado",
      });
    }

    // Crear venta
    const venta = await prisma.venta.create({
      data: {
        clienteId: clienteIdNum,
        platoId: platoIdNum,
        precioFinal,
        estadoPago: estadoPago || "pendiente",
      },
      include: {
        cliente: true,
        plato: true,
      },
    });

    res.status(201).json({
      exito: true,
      datos: venta,
      mensaje: "Venta creada exitosamente",
    });
  } catch (error) {
    console.error("Error al crear venta:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};

// Obtener todas las ventas (con paginación)
export const obtenerVentas = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const ventas = await prisma.venta.findMany({
      skip,
      take: limit,
      include: {
        cliente: true,
        plato: {
          include: {
            vendedor: true,
          },
        },
        pagos: true,
      },
      orderBy: {
        fecha: "desc",
      },
    });

    const total = await prisma.venta.count();

    res.status(200).json({
      exito: true,
      datos: ventas,
      paginacion: {
        paginaActual: page,
        totalPaginas: Math.ceil(total / limit),
        totalRegistros: total,
        limite: limit,
      },
    });
  } catch (error) {
    console.error("Error al obtener ventas:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};

// Obtener una venta por ID
export const obtenerVentaPorId = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        exito: false,
        mensaje: "ID inválido",
      });
    }

    const venta = await prisma.venta.findUnique({
      where: { id },
      include: {
        cliente: true,
        plato: {
          include: {
            vendedor: true,
          },
        },
        pagos: true,
      },
    });

    if (!venta) {
      return res.status(404).json({
        exito: false,
        mensaje: "Venta no encontrada",
      });
    }

    res.status(200).json({
      exito: true,
      datos: venta,
    });
  } catch (error) {
    console.error("Error al obtener venta:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};

// Actualizar una venta (estado de pago o precio)
export const actualizarVenta = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        exito: false,
        mensaje: "ID inválido",
      });
    }

    const { estadoPago, precioFinal } = req.body;

    const ventaExistente = await prisma.venta.findUnique({
      where: { id },
    });

    if (!ventaExistente) {
      return res.status(404).json({
        exito: false,
        mensaje: "Venta no encontrada",
      });
    }

    const data: any = {};
    if (estadoPago !== undefined) {
      if (!["pagado", "pendiente"].includes(estadoPago)) {
        return res.status(422).json({
          exito: false,
          mensaje: "Estado de pago inválido. Debe ser 'pagado' o 'pendiente'",
        });
      }
      data.estadoPago = estadoPago;
    }
    if (precioFinal !== undefined) {
      if (precioFinal <= 0) {
        return res.status(422).json({
          exito: false,
          mensaje: "El precio final debe ser mayor a 0",
        });
      }
      data.precioFinal = precioFinal;
    }

    const ventaActualizada = await prisma.venta.update({
      where: { id },
      data,
      include: {
        cliente: true,
        plato: true,
      },
    });

    res.status(200).json({
      exito: true,
      datos: ventaActualizada,
      mensaje: "Venta actualizada exitosamente",
    });
  } catch (error) {
    console.error("Error al actualizar venta:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};

// Eliminar una venta
export const eliminarVenta = async (req: Request, res: Response) => {
  try {
    const id = getId(req.params.id);
    if (id === null) {
      return res.status(400).json({
        exito: false,
        mensaje: "ID inválido",
      });
    }

    const ventaExistente = await prisma.venta.findUnique({
      where: { id },
    });

    if (!ventaExistente) {
      return res.status(404).json({
        exito: false,
        mensaje: "Venta no encontrada",
      });
    }

    await prisma.venta.delete({
      where: { id },
    });

    res.status(204).send();
  } catch (error) {
    console.error("Error al eliminar venta:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};