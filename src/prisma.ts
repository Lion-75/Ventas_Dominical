import { PrismaClient } from "@prisma/client";

// En Prisma 7, la URL se pasa en el constructor con `datasourceUrl`
const prisma = new PrismaClient({
  datasourceUrl: "file:./dev.db",
});

export default prisma;