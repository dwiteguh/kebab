"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ReceiptText, ArrowRight, Clock } from "lucide-react";
import { formatRupiah, ORDER_STATUS_META } from "@/lib/format";

interface RecentOrderSummary {
  id: number;
  orderNumber: string;
  customerName: string;
  total: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: number;
    quantity: number;
    product: {
      name: string;
    };
  }>;
}

export default function PesananPage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [recentOrders, setRecentOrders] = useState<RecentOrderSummary[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: RecentOrderSummary[]) => {
        if (active && Array.isArray(data)) {
          setRecentOrders(data.slice(0, 6));
        }
      })
      .catch(() => {
        // Ignore network error for recent orders preview
      })
      .finally(() => {
        if (active) setLoadingRecent(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLookup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = orderNumber.trim().toUpperCase();
    if (!cleaned) return;

    setChecking(true);
    setError(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleaned)}`);
      if (!res.ok) {
        setError(
          `Pesanan dengan nomor "${cleaned}" tidak ditemukan. Pastikan penulisan sudah benar.`
        );
        return;
      }
      router.push(`/pesanan/${encodeURIComponent(cleaned)}`);
    } catch {
      setError("Gagal memeriksa nomor pesanan. Coba beberapa saat lagi.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-[#563b2b]/10 sm:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0e5d5] text-[#c77b42]">
          <ReceiptText size={28} />
        </div>

        <h1 className="mt-5 text-3xl font-black text-[#563b2b]">
          Lacak Status Pesanan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6b5d52]">
          Masukkan nomor pesanan yang kamu terima setelah checkout (contoh:{" "}
          <code className="rounded bg-[#faf6ef] px-1.5 py-0.5 font-bold text-[#563b2b]">
            KK-20261206-A1B2C3
          </code>
          ) untuk melihat rincian dan status pembuatannya.
        </p>

        <form
          onSubmit={handleLookup}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#88796d]"
            />
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Masukkan nomor pesanan (KK-...)"
              aria-label="Nomor pesanan"
              className="w-full rounded-full border border-[#563b2b]/20 bg-[#faf6ef] py-3 pl-11 pr-4 text-sm font-semibold uppercase text-[#34271f] placeholder:normal-case placeholder:font-normal focus:border-[#c77b42] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#563b2b] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#c77b42] disabled:opacity-60"
          >
            <span>{checking ? "Mencari..." : "Cek Pesanan"}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-[#fdeceb] px-4 py-3 text-xs font-semibold text-[#9f2c1f]"
          >
            {error}
          </div>
        )}

        <div className="mt-8 border-t border-[#563b2b]/10 pt-6 text-xs text-[#75675c]">
          Belum memesan?{" "}
          <Link
            href="/#menu"
            className="font-bold text-[#c77b42] hover:underline"
          >
            Lihat katalog menu Kebab Kita →
          </Link>
        </div>
      </div>

      {/* RECENT ORDERS */}
      <section className="mt-8">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#563b2b]">
          <Clock size={16} className="text-[#c77b42]" />
          <h2>Pesanan Terbaru</h2>
        </div>

        {loadingRecent ? (
          <div className="mt-3 space-y-3">
            <div className="h-20 animate-pulse rounded-2xl bg-white/70 ring-1 ring-[#563b2b]/10" />
            <div className="h-20 animate-pulse rounded-2xl bg-white/70 ring-1 ring-[#563b2b]/10" />
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-white/70 p-5 text-xs text-[#75675c] ring-1 ring-[#563b2b]/10">
            Belum ada pesanan tercatat. Pesan menu pertamamu sekarang!
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {recentOrders.map((order) => {
              const statusLabel =
                ORDER_STATUS_META[order.status]?.label ?? order.status;
              const summary = order.items
                .map((it) => `${it.product.name} (${it.quantity}x)`)
                .join(", ");

              return (
                <Link
                  key={order.id}
                  href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#563b2b]/10 transition hover:ring-[#c77b42]"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-black text-[#563b2b]">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#f0e5d5] px-2.5 py-0.5 text-[11px] font-bold text-[#563b2b]">
                        {statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#75675c]">
                      {order.customerName} • {summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <strong className="text-sm font-black text-[#c77b42]">
                      {formatRupiah(order.total)}
                    </strong>
                    <ArrowRight size={15} className="text-[#88796d]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
