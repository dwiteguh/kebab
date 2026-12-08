import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductCard from "@/components/ProductCard";

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
  });

  if (!product || !product.isAvailable) {
    notFound();
  }

  const relatedProducts = await prisma.product.findMany({
    where: {
      isAvailable: true,
      NOT: { id: product.id },
    },
    take: 3,
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      image: true,
      category: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <Link
        href="/#menu"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#563b2b] transition hover:text-[#c77b42]"
      >
        <ArrowLeft size={16} />
        <span>Kembali ke Daftar Menu</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/10 md:grid-cols-12 md:p-8">
        <div className="md:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#eee0cd]">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              preload
              className="object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-[#c77b42] shadow-sm">
              {product.category}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-center md:col-span-6">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#eef7eb] px-3 py-1 text-xs font-bold text-[#3f7d32]">
            <CheckCircle2 size={14} />
            <span>Tersedia Hari Ini</span>
          </div>

          <h1 className="mt-3 text-3xl font-black text-[#563b2b] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-2 text-2xl font-black text-[#c77b42]">
            {formatRupiah(product.price)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#6b5d52]">
            {product.description}
          </p>

          <ProductDetailClient
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
              category: product.category,
            }}
          />
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-black text-[#563b2b]">
            Menu Lainnya yang Mungkin Kamu Suka
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="h-5 w-44 animate-pulse rounded bg-[#e8d9c5]" />
      <div className="mt-6 h-[420px] animate-pulse rounded-3xl bg-white/80 ring-1 ring-[#563b2b]/10" />
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
