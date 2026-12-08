
import { NextRequest, NextResponse, connection } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

interface CreateProductBody {
  name?: string;
  price?: number | string;
  description?: string;
  category?: string;
  image?: string;
}

function slugifyProductName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return base || "produk";
}

function sanitizeImagePath(image?: string): string {
  const trimmed = image?.trim() ?? "";
  if (!trimmed) return "/images/pp.jpg";
  if (trimmed.startsWith("/images/") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return "/images/pp.jpg";
}

export async function GET() {
  await connection();

  try {
    const products = await prisma.product.findMany({
      where: {
        isAvailable: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Gagal mengambil produk:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateProductBody;

    const name = body.name?.trim() ?? "";
    const description = body.description?.trim() ?? "";
    const category = body.category?.trim() || "Kebab";
    const parsedPrice = Number(body.price);
    const image = sanitizeImagePath(body.image);

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { message: "Nama produk harus 2–100 karakter." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(parsedPrice) || parsedPrice < 1000 || parsedPrice > 10_000_000) {
      return NextResponse.json(
        { message: "Harga produk harus bilangan bulat minimal Rp1.000." },
        { status: 400 }
      );
    }

    if (description.length < 5 || description.length > 500) {
      return NextResponse.json(
        { message: "Deskripsi produk harus 5–500 karakter." },
        { status: 400 }
      );
    }

    const baseSlug = slugifyProductName(name);
    const existing = await prisma.product.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const slug = existing
      ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
      : baseSlug;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price: parsedPrice,
        category,
        image,
        isAvailable: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Gagal menambah produk:", error);

    return NextResponse.json(
      { message: "Gagal menyimpan produk ke database." },
      { status: 500 }
    );
  }
}
