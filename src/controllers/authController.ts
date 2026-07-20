import { Request, Response } from "express";
import prisma from "../prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "mi_secreto_super_seguro";

// Registrar un nuevo usuario
export const registrar = async (req: Request, res: Response) => {
  try {
    const { email, password, rol } = req.body;

    // Validar que el email no esté en uso
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email },
    });
    if (usuarioExistente) {
      return res.status(409).json({
        exito: false,
        mensaje: "El email ya está registrado",
      });
    }

    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear el usuario
    const usuario = await prisma.usuario.create({
      data: {
        email,
        password: hashedPassword,
        rol: rol || "vendedor",
      },
    });

    res.status(201).json({
      exito: true,
      mensaje: "Usuario registrado exitosamente",
      usuario: {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error("Error al registrar:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};

// Iniciar sesión
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario por email
    const usuario = await prisma.usuario.findUnique({
      where: { email },
    });
    if (!usuario) {
      return res.status(401).json({
        exito: false,
        mensaje: "Credenciales inválidas",
      });
    }

    // Verificar contraseña
    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      return res.status(401).json({
        exito: false,
        mensaje: "Credenciales inválidas",
      });
    }

    // Generar JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
      },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      exito: true,
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
};