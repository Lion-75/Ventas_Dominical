import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "mi_secreto_super_seguro";

export const autenticar = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      exito: false,
      mensaje: "Token no proporcionado",
    });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({
      exito: false,
      mensaje: "Token inválido",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.body.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      exito: false,
      mensaje: "Token inválido o expirado",
    });
  }
};

export const autorizar = (rolesPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const usuario = req.body.usuario;
    if (!usuario) {
      return res.status(401).json({
        exito: false,
        mensaje: "No autenticado",
      });
    }

    if (!rolesPermitidos.includes(usuario.rol)) {
      return res.status(403).json({
        exito: false,
        mensaje: "No tienes permisos para realizar esta acción",
      });
    }

    next();
  };
};