"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ProductCard from "./ProductCard";

export interface CatalogProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

export default function MenuCatalog({
  products,
}: {
  products: CatalogProduct[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["Semua", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory =
        selectedCategory === "Semua" || product.category === selectedCategory;
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [products, selectedCategory, query]);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-black text-[#563b2b]">Daftar Produk</h3>
        <span className="rounded-full bg-[#f0e5d5] px-3 py-1 text-xs font-bold text-[#563b2b]">
          {products.length} produk
        </span>
      </div>

      <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-[#563b2b] text-white shadow-sm"
                    : "bg-white text-[#563b2b] ring-1 ring-[#563b2b]/15 hover:bg-[#f0e5d5]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#88796d]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari menu favoritmu..."
            aria-label="Cari menu"
            className="w-full rounded-full border border-[#563b2b]/15 bg-white py-2 pl-10 pr-4 text-sm text-[#34271f] placeholder:text-[#9c8c7e] focus:border-[#c77b42] focus:outline-none"
          />
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-[#563b2b]/10">
          <p className="text-base font-bold text-[#563b2b]">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-[#75675c]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("Semua");
              setQuery("");
            }}
            className="mt-4 rounded-full bg-[#563b2b] px-5 py-2 text-xs font-bold text-white"
          >
            Tampilkan Semua Menu
          </button>
        </div>
      )}
    </div>
  );
}
