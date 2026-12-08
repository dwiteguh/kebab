"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { ALLOWED_ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/format";

export default function OrderStatusControls({
  orderNumber,
  currentStatus,
}: {
  orderNumber: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = async (nextStatus: string) => {
    if (nextStatus === currentStatus) return;
    setUpdating(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (!res.ok) {
        const data = (await res.json()) as { message?: string };
        setError(data.message ?? "Gagal memperbarui status.");
        return;
      }

      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="mt-6 rounded-2xl bg-[#faf6ef] p-4 ring-1 ring-[#563b2b]/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#563b2b]">
          Pembaruan Status Dapur
        </p>
        {updating && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#c77b42]">
            <RefreshCw size={12} className="animate-spin" />
            Menyimpan...
          </span>
        )}
      </div>

      {error && (
        <p className="mt-2 text-xs font-semibold text-[#9f2c1f]">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {ALLOWED_ORDER_STATUSES.map((status) => {
          const active = status === currentStatus;
          const label = ORDER_STATUS_META[status]?.label ?? status;
          return (
            <button
              key={status}
              type="button"
              disabled={updating || active}
              onClick={() => handleStatusChange(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#563b2b] text-white"
                  : "bg-white text-[#563b2b] ring-1 ring-[#563b2b]/15 hover:bg-[#f0e5d5]"
              } disabled:cursor-default`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
