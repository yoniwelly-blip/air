import { NextResponse } from "next/server";
import { getSettingsModel, normalizeSettingsPayload } from "@/lib/settings-entity";

export async function PUT(req: Request, { params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity, id } = await params;
  const model = getSettingsModel(entity);
  if (!model) return NextResponse.json({ error: "Invalid entity" }, { status: 400 });

  try {
    const body = await req.json();
    const payload = normalizeSettingsPayload(entity, body);
    const data = await (model as any).update({
      where: { id: id },
      data: payload,
    });
    return NextResponse.json(data);
  } catch (err: any) {
    const status = err?.code === "P2002" ? 409 : 500;
    const message = err?.code === "P2002" ? "An entry with this value already exists." : err.message;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity, id } = await params;
  const model = getSettingsModel(entity);
  if (!model) return NextResponse.json({ error: "Invalid entity" }, { status: 400 });

  try {
    await (model as any).delete({ where: { id: id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
