export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; description: string; tone: "pending" | "process" | "done" | "cancel" }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    description: "Pesanan sudah masuk dan menunggu diproses oleh dapur.",
    tone: "pending",
  },
  DIPROSES: {
    label: "Sedang Disiapkan",
    description: "Kebab hangatmu sedang diracik oleh tim Kebab Kita.",
    tone: "process",
  },
  SELESAI: {
    label: "Selesai",
    description: "Pesanan telah selesai dan diterima pelanggan.",
    tone: "done",
  },
  DIBATALKAN: {
    label: "Dibatalkan",
    description: "Pesanan telah dibatalkan.",
    tone: "cancel",
  },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH: "Tunai (COD / Bayar di Tempat)",
  QRIS: "QRIS",
  TRANSFER: "Transfer Bank",
};

export const ALLOWED_PAYMENT_METHODS = ["CASH", "QRIS", "TRANSFER"] as const;
export const ALLOWED_ORDER_STATUSES = [
  "PENDING",
  "DIPROSES",
  "SELESAI",
  "DIBATALKAN",
] as const;
