"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatRupiah, PAYMENT_METHOD_LABELS } from "@/lib/format";

export default function KeranjangPage() {
  const router = useRouter();
  const {
    items,
    totalItems,
    totalPrice,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage("Keranjang belanja masih kosong.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          notes,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        orderNumber?: string;
        message?: string;
      };

      if (!response.ok || !data.orderNumber) {
        setErrorMessage(
          data.message ?? "Gagal mengirim pesanan. Periksa kembali datamu."
        );
        return;
      }

      clearCart();
      router.push(`/pesanan/${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setErrorMessage("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="h-64 animate-pulse rounded-3xl bg-white/80 ring-1 ring-[#563b2b]/10" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/#menu"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#563b2b] hover:text-[#c77b42]"
          >
            <ArrowLeft size={16} />
            <span>Tambah Menu Lain</span>
          </Link>
          <h1 className="mt-2 text-3xl font-black text-[#563b2b]">
            Keranjang & Checkout
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-[#a44530] hover:underline"
          >
            Kosongkan Keranjang
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-12 text-center shadow-sm ring-1 ring-[#563b2b]/10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0e5d5] text-[#c77b42]">
            <ShoppingBag size={30} />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-[#563b2b]">
            Keranjang Belanja Masih Kosong
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#75675c]">
            Yuk pilih kebab hangat atau minuman segar favoritmu dari menu kami!
          </p>
          <Link
            href="/#menu"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#563b2b] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#c77b42]"
          >
            Jelajahi Menu
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* CART ITEMS */}
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#563b2b]/10 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/produk/${item.slug}`}
                  className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#eee0cd] sm:w-28"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#c77b42]">
                    {item.category}
                  </span>
                  <Link href={`/produk/${item.slug}`}>
                    <h2 className="text-base font-extrabold text-[#563b2b] hover:text-[#c77b42]">
                      {item.name}
                    </h2>
                  </Link>
                  <p className="mt-0.5 text-sm font-semibold text-[#75675c]">
                    {formatRupiah(item.price)} / porsi
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#faf6ef] px-2 py-1 ring-1 ring-[#563b2b]/15">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Kurangi ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#563b2b] hover:bg-white"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-6 text-center text-sm font-extrabold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Tambah ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#563b2b] hover:bg-white"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <strong className="text-base font-black text-[#c77b42]">
                      {formatRupiah(item.price * item.quantity)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="rounded-lg p-1.5 text-[#a44530] transition hover:bg-[#fdeceb]"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CHECKOUT FORM */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/10"
            >
              <h2 className="text-xl font-black text-[#563b2b]">
                Data Pengiriman
              </h2>
              <p className="mt-1 text-xs text-[#75675c]">
                Isi data dengan lengkap agar pesanan cepat kami antarkan.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-[#fdeceb] px-4 py-3 text-xs font-semibold text-[#9f2c1f]"
                >
                  {errorMessage}
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="customerName"
                    className="block text-xs font-bold text-[#563b2b]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="mt-1.5 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-4 py-2.5 text-sm focus:border-[#c77b42] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-bold text-[#563b2b]"
                  >
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    minLength={8}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="mt-1.5 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-4 py-2.5 text-sm focus:border-[#c77b42] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="block text-xs font-bold text-[#563b2b]"
                  >
                    Alamat Pengiriman
                  </label>
                  <textarea
                    id="address"
                    required
                    minLength={5}
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jalan, nomor rumah, patokan lokasi..."
                    className="mt-1.5 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-4 py-2.5 text-sm focus:border-[#c77b42] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="paymentMethod"
                    className="block text-xs font-bold text-[#563b2b]"
                  >
                    Metode Pembayaran
                  </label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-4 py-2.5 text-sm focus:border-[#c77b42] focus:bg-white focus:outline-none"
                  >
                    {Object.entries(PAYMENT_METHOD_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="block text-xs font-bold text-[#563b2b]"
                  >
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Sambal dipisah, tanpa bawang..."
                    className="mt-1.5 w-full rounded-xl border border-[#563b2b]/20 bg-[#faf6ef] px-4 py-2.5 text-sm focus:border-[#c77b42] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-[#563b2b]/10 pt-4 text-sm">
                <div className="flex justify-between text-[#75675c]">
                  <span>Total Item</span>
                  <span className="font-semibold text-[#34271f]">
                    {totalItems} porsi
                  </span>
                </div>
                <div className="flex justify-between text-[#75675c]">
                  <span>Biaya Pengiriman</span>
                  <span className="font-semibold text-[#3f7d32]">Gratis</span>
                </div>
                <div className="flex items-center justify-between pt-2 text-base font-black text-[#563b2b]">
                  <span>Total Bayar</span>
                  <span className="text-xl text-[#c77b42]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#563b2b] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#c77b42] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CheckCircle size={18} />
                <span>
                  {submitting ? "Memproses Pesanan..." : "Buat Pesanan Sekarang"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
