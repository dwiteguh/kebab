import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export interface ProductCardItem {
  slug: string;
  name: string;
  description: string;
  price: number | string;
  image?: string | null;
  category: string;
}

interface ProductCardProps {
  product: ProductCardItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatRupiah = (price: number | string) => {
    const numericPrice = Number(price) || 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(numericPrice);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#563b2b]/10 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/produk/${product.slug}`} className="relative block h-56 w-full overflow-hidden bg-[#eee0cd]">
        <img
          src={product.image || "/images/placeholder-product.png"}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-full bg-[#faf6ef]/95 px-3 py-1 text-xs font-bold text-[#563b2b] shadow-sm">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link href={`/produk/${product.slug}`}>
            <h3 className="text-lg font-extrabold text-[#563b2b] transition hover:text-[#c77b42]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#75675c]">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#563b2b]/10 pt-4">
          <strong className="text-base font-black text-[#563b2b]">
            {formatRupiah(product.price)}
          </strong>

          <Link
            href={`/produk/${product.slug}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#563b2b] text-white transition hover:bg-[#c77b42]"
            aria-label={`Lihat ${product.name}`}
          >
            <ShoppingBag size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}