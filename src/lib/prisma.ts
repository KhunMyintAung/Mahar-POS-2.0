import { PrismaClient } from "@prisma/client";
import { createPglitePrismaClient } from "./pgliteServer";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function makePrisma(): PrismaClient {
  const url = process.env.DATABASE_URL?.trim();
  if (url && !url.includes("CHANGE_ME")) {
    return new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }
  return createPglitePrismaClient();
}

export const prisma = globalForPrisma.prisma ?? makePrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export type Tx = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;
