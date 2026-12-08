import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Flame, ShieldCheck, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import MenuCatalog from "@/components/MenuCatalog";
import AddProductForm from "@/components/AddProductForm";

async function ProductListSection() {
  await connection();

  const products = await prisma.product.findMany({
    where: {
      isAvailable: true,
    },
    orderBy: {
      createdAt: "desc",
    },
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

  if (products.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-[#563b2b]/10">
        <p className="font-bold text-[#563b2b]">
          Belum ada menu yang tersedia saat ini.
        </p>
        <p className="mt-1 text-sm text-[#75675c]">
          Tambahkan menu pertama melalui formulir Tambah Produk atau jalankan seed database.
        </p>
      </div>
    );
  }

  return <MenuCatalog products={products} />;
}

function MenuSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="h-96 animate-pulse rounded-2xl bg-white/70 ring-1 ring-[#563b2b]/10"
        />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div>
      {/* HERO SECTION */}
      <section className="bg-[#f0e5d5]" id="home">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-12">
          <div className="text-center lg:col-span-7 lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#c77b42] ring-1 ring-[#563b2b]/10">
              <Flame size={14} />
              Selamat Datang di Kebab Kita
            </span>

            <h1 className="mt-5 text-4xl font-black leading-[1.12] tracking-tight text-[#563b2b] sm:text-5xl lg:text-6xl">
              Kelezatan Kebab
              <br />
              <span className="text-[#c77b42]">Dalam Setiap Gigitan.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#6b5d52] lg:mx-0">
              Nikmati kebab panggang hangat dengan tortilla lembut, daging
              pilihan melimpah, sayuran segar, dan saus spesial racikan dapur
              kami. Pesan cepat langsung dari rumah!
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#563b2b] px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#c77b42]"
              >
                <span>Jelajahi Menu</span>
                <ArrowRight size={17} />
              </a>

              <Link
                href="/pesanan"
                className="inline-flex items-center gap-2 rounded-full border border-[#563b2b]/25 bg-white/80 px-6 py-3.5 text-sm font-bold text-[#563b2b] transition hover:bg-white"
              >
                Lacak Pesanan
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="overflow-hidden rounded-3xl bg-[#e9d6be] shadow-2xl ring-4 ring-white/70">
                <Image
                  src="/images/pp.jpg"
                  alt="Kebab Kita Spesial"
                  width={600}
                  height={450}
                  priority
                  className="h-auto w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 right-4 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-[#563b2b]/10">
                <p className="text-xs font-extrabold text-[#563b2b]">
                  Fresh & Delicious
                </p>
                <p className="text-[11px] font-medium text-[#88796d]">
                  Dibuat hangat tiap pesanan
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MENU SECTION */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8" id="menu">
        <div className="mb-10 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#c77b42]">
            Katalog Produk UMKM
          </p>
          <h2 className="mt-2 text-3xl font-black text-[#563b2b] sm:text-4xl">
            Menu Favorit Kami
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#75675c]">
            Pilih varian kebab dan minuman favoritmu, atau tambahkan menu baru
            langsung ke database Postgres.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4" id="tambah-produk">
            <AddProductForm />
          </div>

          <div className="lg:col-span-8">
            <Suspense fallback={<MenuSkeleton />}>
              <ProductListSection />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ABOUT / KEUNGGULAN SECTION */}
      <section className="bg-[#f0e5d5] py-16" id="tentang">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#c77b42]">
              Cerita Kami
            </p>
            <h2 className="mt-2 text-3xl font-black text-[#563b2b] sm:text-4xl">
              Kebab Enak, Harga Bersahabat.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#6b5d52]">
              Kebab Kita hadir untuk menyajikan makanan lezat dengan kualitas
              bahan segar dan cita rasa yang selalu kami jaga di setiap porsi.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0e5d5] text-[#c77b42]">
                <Flame size={22} />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-[#563b2b]">
                Dipanggang Hangat
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#75675c]">
                Setiap kebab dipanggang sesaat setelah pesanan diterima agar
                tortilla renyah dan isian tetap hangat.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0e5d5] text-[#c77b42]">
                <ShieldCheck size={22} />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-[#563b2b]">
                Bahan Segar Berkualitas
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#75675c]">
                Menggunakan daging berbumbu pilihan, sayuran segar setiap hari,
                dan saus racikan spesial tanpa pengawet.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#563b2b]/8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0e5d5] text-[#c77b42]">
                <Clock size={22} />
              </div>
              <h3 className="mt-4 text-base font-extrabold text-[#563b2b]">
                Pesan Cepat & Mudah
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#75675c]">
                Pilih menu, isi alamat pengiriman, dan pantau status pesananmu
                secara langsung lewat nomor pesanan.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}