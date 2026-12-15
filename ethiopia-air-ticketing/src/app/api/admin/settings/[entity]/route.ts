import { NextResponse } from "next/server";
import { getSettingsModel, normalizeSettingsPayload } from "@/lib/settings-entity";

export async function GET(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const model = getSettingsModel(entity);
  if (!model) return NextResponse.json({ error: "Invalid entity" }, { status: 400 });

  try {
    const orderBy = entity === "airlines" ? { code: "asc" } : { createdAt: "desc" };
    const data = await (model as any).findMany({ orderBy });
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params;
  const model = getSettingsModel(entity);
  if (!model) return NextResponse.json({ error: "Invalid entity" }, { status: 400 });

  try {
    const body = await req.json();
    const payload = normalizeSettingsPayload(entity, body);
    const data = await (model as any).create({ data: payload });
    return NextResponse.json(data);
  } catch (err: any) {
    const status = err?.code === "P2002" ? 409 : 500;
    const message = err?.code === "P2002" ? "An entry with this value already exists." : err.message;
    return NextResponse.json({ error: message }, { status });
  }
}
