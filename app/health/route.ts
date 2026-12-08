import { NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();

  try {
    await prisma.$queryRaw`SELECT 1`;
    const productCount = await prisma.product.count();

    return NextResponse.json(
      {
        status: "ok",
        service: "kebab-kita",
        database: "connected",
        productCount,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Healthcheck database gagal:", error);

    return NextResponse.json(
      {
        status: "error",
        service: "kebab-kita",
        database: "disconnected",
        message: "Koneksi database gagal.",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
