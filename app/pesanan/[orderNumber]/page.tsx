import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ChefHat,
  XCircle,
  MapPin,
  Phone,
  User,
  CreditCard,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatRupiah,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import OrderStatusControls from "@/components/OrderStatusControls";

function StatusBadge({ status }: { status: string }) {
  const meta = ORDER_STATUS_META[status] ?? {
    label: status,
    description: "",
    tone: "pending" as const,
  };

  const styles = {
    pending: "bg-[#fef3c7] text-[#92400e]",
    process: "bg-[#e0f2fe] text-[#075985]",
    done: "bg-[#dcfce7] text-[#166534]",
    cancel: "bg-[#fee2e2] text-[#991b1b]",
  }[meta.tone];

  const Icon = {
    pending: Clock,
    process: ChefHat,
    done: CheckCircle2,
    cancel: XCircle,
  }[meta.tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${styles}`}
    >
      <Icon size={14} />
      <span>{meta.label}</span>
    </span>
  );
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await connection();
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber).toUpperCase();

  const order = await prisma.order.findUnique({
    where: { orderNumber: decoded },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              image: true,
              category: true,
            },
          },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const createdFormatted = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(order.createdAt);

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/pesanan"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#563b2b] hover:text-[#c77b42]"
        >
          <ArrowLeft size={16} />
          <span>Lacak Pesanan Lain</span>
        </Link>

        <Link
          href="/#menu"
          className="rounded-full bg-[#f0e5d5] px-4 py-2 text-xs font-bold text-[#563b2b] hover:bg-[#e5d2ba]"
        >
          Pesan Lagi
        </Link>
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/10 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#563b2b]/10 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#c77b42]">
              Bukti Pemesanan
            </p>
            <h1 className="mt-1 text-2xl font-black text-[#563b2b] sm:text-3xl">
              {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-[#88796d]">
              Dibuat pada {createdFormatted}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <StatusBadge status={order.status} />
            {statusMeta?.description && (
              <p className="mt-2 max-w-xs text-xs text-[#75675c]">
                {statusMeta.description}
              </p>
            )}
          </div>
        </div>

        {/* CUSTOMER INFO */}
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl bg-[#faf6ef] p-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <User size={17} className="mt-0.5 shrink-0 text-[#c77b42]" />
            <div>
              <span className="block text-[11px] font-bold uppercase text-[#88796d]">
                Pemesan
              </span>
              <p className="text-sm font-bold text-[#34271f]">
                {order.customerName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone size={17} className="mt-0.5 shrink-0 text-[#c77b42]" />
            <div>
              <span className="block text-[11px] font-bold uppercase text-[#88796d]">
                No. WhatsApp / HP
              </span>
              <p className="text-sm font-bold text-[#34271f]">{order.phone}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-[#c77b42]" />
            <div>
              <span className="block text-[11px] font-bold uppercase text-[#88796d]">
                Alamat Pengiriman
              </span>
              <p className="text-sm text-[#34271f]">{order.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CreditCard size={17} className="mt-0.5 shrink-0 text-[#c77b42]" />
            <div>
              <span className="block text-[11px] font-bold uppercase text-[#88796d]">
                Pembayaran
              </span>
              <p className="text-sm font-bold text-[#34271f]">
                {PAYMENT_METHOD_LABELS[order.paymentMethod] ??
                  order.paymentMethod}
              </p>
            </div>
          </div>

          {order.notes && (
            <div className="sm:col-span-2">
              <span className="block text-[11px] font-bold uppercase text-[#88796d]">
                Catatan
              </span>
              <p className="mt-0.5 text-sm italic text-[#563b2b]">
                &ldquo;{order.notes}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* ITEMS LIST */}
        <div className="mt-7">
          <h2 className="text-base font-extrabold text-[#563b2b]">
            Rincian Menu ({order.items.length} jenis)
          </h2>

          <div className="mt-3 divide-y divide-[#563b2b]/10 rounded-2xl border border-[#563b2b]/10">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#eee0cd]">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/produk/${item.product.slug}`}
                      className="text-sm font-extrabold text-[#563b2b] hover:text-[#c77b42]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-[#75675c]">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                </div>

                <strong className="text-sm font-black text-[#34271f]">
                  {formatRupiah(item.subtotal)}
                </strong>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#563b2b]/10 pt-4">
            <span className="text-base font-extrabold text-[#563b2b]">
              Total Pembayaran
            </span>
            <strong className="text-2xl font-black text-[#c77b42]">
              {formatRupiah(order.total)}
            </strong>
          </div>
        </div>

        <OrderStatusControls
          orderNumber={order.orderNumber}
          currentStatus={order.status}
        />
      </div>
    </div>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="h-[480px] animate-pulse rounded-3xl bg-white/80 ring-1 ring-[#563b2b]/10" />
    </div>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
