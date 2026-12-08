import { NextRequest, NextResponse, connection } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ALLOWED_PAYMENT_METHODS } from "@/lib/format";

interface CreateOrderItemInput {
  productId: number;
  quantity: number;
}

interface CreateOrderBody {
  customerName?: string;
  phone?: string;
  address?: string;
  notes?: string;
  paymentMethod?: string;
  items?: CreateOrderItemInput[];
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KK-${y}${m}${d}-${suffix}`;
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const orderNumber = request.nextUrl.searchParams.get("orderNumber")?.trim();

    if (orderNumber) {
      const order = await prisma.order.findUnique({
        where: { orderNumber: orderNumber.toUpperCase() },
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
    }

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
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

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Gagal mengambil daftar pesanan:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data pesanan" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderBody;

    const customerName = body.customerName?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const address = body.address?.trim() ?? "";
    const notes = body.notes?.trim() || null;
    const paymentMethod = (body.paymentMethod?.trim() ?? "CASH").toUpperCase();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return NextResponse.json(
        { message: "Nama pemesan minimal 2 karakter." },
        { status: 400 }
      );
    }

    if (phone.length < 8) {
      return NextResponse.json(
        { message: "Nomor telepon/WhatsApp tidak valid." },
        { status: 400 }
      );
    }

    if (address.length < 5) {
      return NextResponse.json(
        { message: "Alamat pengiriman harus diisi lengkap." },
        { status: 400 }
      );
    }

    if (
      !ALLOWED_PAYMENT_METHODS.includes(
        paymentMethod as (typeof ALLOWED_PAYMENT_METHODS)[number]
      )
    ) {
      return NextResponse.json(
        { message: "Metode pembayaran tidak didukung." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { message: "Keranjang belanja masih kosong." },
        { status: 400 }
      );
    }

    // Consolidate duplicate productIds safely
    const quantityByProductId = new Map<number, number>();
    for (const item of rawItems) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 99
      ) {
        return NextResponse.json(
          { message: "Item atau jumlah pesanan tidak valid." },
          { status: 400 }
        );
      }

      quantityByProductId.set(
        productId,
        (quantityByProductId.get(productId) ?? 0) + quantity
      );
    }

    const productIds = Array.from(quantityByProductId.keys());

    const createdOrder = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          isAvailable: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new Error("PRODUCT_UNAVAILABLE");
      }

      const productMap = new Map(products.map((p) => [p.id, p]));

      let total = 0;
      const orderItemsData = productIds.map((productId) => {
        const product = productMap.get(productId)!;
        const quantity = quantityByProductId.get(productId)!;
        const subtotal = product.price * quantity;
        total += subtotal;

        return {
          productId,
          quantity,
          price: product.price,
          subtotal,
        };
      });

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerName,
          phone,
          address,
          notes,
          total,
          status: "PENDING",
          paymentMethod,
          items: {
            create: orderItemsData,
          },
        },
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
    });

    return NextResponse.json(createdOrder, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json(
        { message: "Sebagian produk tidak tersedia atau tidak ditemukan." },
        { status: 400 }
      );
    }

    console.error("Gagal membuat pesanan:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses pesanan." },
      { status: 500 }
    );
  }
}
