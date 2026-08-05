import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const article = await prisma.news.findUnique({
      where: { id, active: true },
    });
    
    if (!article) {
      return NextResponse.json({ error: "News article not found" }, { status: 404 });
    }
    
    return NextResponse.json(article);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch news article" }, { status: 500 });
  }
}
