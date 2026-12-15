import { prisma } from "@/lib/prisma";

export function getSettingsModel(entity: string) {
  switch (entity) {
    case "payment-modes":
      return prisma.paymentMode;
    case "branch-offices":
      return prisma.branchOffice;
    case "non-iata":
      return prisma.nonIata;
    case "agent-codes":
      return prisma.agentCode;
    case "airlines":
      return prisma.airline;
    default:
      return null;
  }
}

export function normalizeSettingsPayload(
  entity: string,
  body: Record<string, unknown>
) {
  const normalized: Record<string, unknown> = { ...body };

  if (typeof normalized.name === "string") {
    normalized.name = normalized.name.trim();
  }
  if (typeof normalized.code === "string") {
    const trimmed = normalized.code.trim();
    normalized.code = entity === "airlines" ? trimmed.toUpperCase() : trimmed;
  }

  return normalized;
}
