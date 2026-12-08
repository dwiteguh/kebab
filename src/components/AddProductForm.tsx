"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, CheckCircle2 } from "lucide-react";

const IMAGE_PRESETS = [
  { label: "Kebab Original", value: "/images/pp.jpg" },
  { label: "Kebab Jumbo", value: "/images/jumbo.jpg" },
  { label: "Kebab Mozarella", value: "/images/keju.jpg" },
  { label: "Kebab Sosis", value: "/images/sosis.jpg" },
  { label: "Kebab Ayam Pedas", value: "/images/ayam.jpg" },
  { label: "Es Teh Tarik", value: "/images/esteh.jpg" },
];

const CATEGORIES = ["Kebab", "Minuman", "Camilan"];

export default function AddProductForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Kebab");
  const [image, setImage] = useState("/images/pp.jpg");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          price: Number(price),
          category,
          image,
          description,
        }),
      });

      const data = (await response.json()) as {
        name?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(data.message ?? "Gagal menyimpan produk.");
        return;
      }

      setSuccess(`Produk "${data.name ?? name}" berhasil disimpan ke database!`);
      setName("");
      setPrice("");
      setDescription("");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/10"
      aria-labelledby="tambah-produk-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3
            id="tambah-produk-heading"
            className="text-lg font-black text-[#563b2b]"
          >
            Tambah Produk
          </h3>
          <p className="mt-0.5 text-xs text-[#75675c]">
            Data disimpan ke database Postgres.
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0e5d5] text-[#c77b42]">
          <PlusCircle size={18} />
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-[#fdeceb] px-3.5 py-2.5 text-xs font-semibold text-[#9f2c1f]"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef7eb] px-3.5 py-2.5 text-xs font-semibold text-[#3f7d32]"
        >
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor="product-name"
            className="block text-xs font-bold text-[#563b2b]"
          >
            Nama produk
          </label>
          <input
            id="product-name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kebab Rendang Spesial"
            className="mt-1 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-3.5 py-2.5 text-sm text-[#34271f] placeholder:text-[#9c8c7e] focus:border-[#c77b42] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-price"
              className="block text-xs font-bold text-[#563b2b]"
            >
              Harga (Rp)
            </label>
            <input
              id="product-price"
              type="number"
              required
              min={1000}
              step={500}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="15000"
              className="mt-1 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-3.5 py-2.5 text-sm text-[#34271f] placeholder:text-[#9c8c7e] focus:border-[#c77b42] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-bold text-[#563b2b]"
            >
              Kategori
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-3.5 py-2.5 text-sm text-[#34271f] focus:border-[#c77b42] focus:bg-white focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="product-image"
            className="block text-xs font-bold text-[#563b2b]"
          >
            Foto Menu
          </label>
          <select
            id="product-image"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-3.5 py-2.5 text-sm text-[#34271f] focus:border-[#c77b42] focus:bg-white focus:outline-none"
          >
            {IMAGE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="block text-xs font-bold text-[#563b2b]"
          >
            Deskripsi
          </label>
          <textarea
            id="product-description"
            required
            minLength={5}
            maxLength={500}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Keterangan singkat produk"
            className="mt-1 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-3.5 py-2.5 text-sm text-[#34271f] placeholder:text-[#9c8c7e] focus:border-[#c77b42] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#563b2b] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#c77b42] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Menyimpan..." : "Simpan produk"}
      </button>
    </form>
  );
}
