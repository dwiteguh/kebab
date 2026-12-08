"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { useCart, type CartProduct } from "@/context/CartContext";
import { formatRupiah } from "@/lib/format";

export default function ProductDetailClient({
  product,
}: {
  product: CartProduct;
}) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const router = useRouter();

  const handleOrderNow = () => {
    addItem(product, quantity);
    router.push("/keranjang");
  };

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#faf6ef] p-4 ring-1 ring-[#563b2b]/10">
        <div>
          <span className="block text-xs font-semibold text-[#88796d]">
            Jumlah Pesanan
          </span>
          <div className="mt-2 inline-flex items-center gap-3 rounded-full bg-white px-2 py-1 ring-1 ring-[#563b2b]/15">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#563b2b] transition hover:bg-[#f0e5d5]"
            >
              <Minus size={16} />
            </button>
            <span className="min-w-7 text-center text-sm font-extrabold text-[#34271f]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              aria-label="Tambah jumlah"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#563b2b] transition hover:bg-[#f0e5d5]"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-xs font-semibold text-[#88796d]">
            Subtotal
          </span>
          <strong className="text-2xl font-black text-[#c77b42]">
            {formatRupiah(product.price * quantity)}
          </strong>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => addItem(product, quantity)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#563b2b] bg-white px-6 py-3.5 text-sm font-bold text-[#563b2b] transition hover:bg-[#faf6ef]"
        >
          <ShoppingBag size={18} />
          <span>Tambah ke Keranjang</span>
        </button>

        <button
          type="button"
          onClick={handleOrderNow}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#563b2b] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#c77b42]"
        >
          <Zap size={18} />
          <span>Pesan Sekarang</span>
        </button>
      </div>
    </div>
  );
}
