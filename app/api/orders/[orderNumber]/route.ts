import { NextRequest, NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ALLOWED_ORDER_STATUSES } from "@/lib/format";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  await connection();

  try {
    const { orderNumber } = await params;

    const order = await prisma.order.findUnique({
      where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
                category: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Gagal mengambil detail pesanan:", error);
    return NextResponse.json(
      { message: "Gagal mengambil detail pesanan" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const body = (await request.json()) as { status?: string };
    const status = body.status?.trim().toUpperCase() ?? "";

    if (
      !ALLOWED_ORDER_STATUSES.includes(
        status as (typeof ALLOWED_ORDER_STATUSES)[number]
      )
    ) {
      return NextResponse.json(
        { message: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { orderNumber: decodeURIComponent(orderNumber).toUpperCase() },
      data: { status },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Gagal memperbarui status pesanan:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui status pesanan" },
      { status: 500 }
    );
  }
}
