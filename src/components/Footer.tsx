import Link from "next/link";
import { STUDENT_INFO } from "@/lib/student";

export default function Footer() {
  return (
    <footer className="border-t border-[#563b2b]/10 bg-[#faf6ef]">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <Link
              href="/"
              className="text-xl font-black tracking-tight text-[#563b2b]"
            >
              KEBAB<span className="text-[#c77b42]">KITA.</span>
            </Link>
            <p className="mt-1 text-xs text-[#75675c]">
              Hangat, melimpah, dan diracik segar setiap pesanan.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[#563b2b]">
            <Link href="/#menu" className="hover:text-[#c77b42]">
              Menu Favorit
            </Link>
            <Link href="/#tambah-produk" className="hover:text-[#c77b42]">
              Tambah Produk
            </Link>
            <Link href="/keranjang" className="hover:text-[#c77b42]">
              Keranjang
            </Link>
            <Link href="/pesanan" className="hover:text-[#c77b42]">
              Lacak Pesanan
            </Link>
            <Link href="/health" className="hover:text-[#c77b42]">
              Health Check
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#563b2b]/10 pt-4 text-center text-xs text-[#75675c] sm:flex-row sm:text-left">
          <p className="font-semibold text-[#563b2b]">
            Dibuat oleh {STUDENT_INFO.name}, NIM {STUDENT_INFO.nim}
          </p>
          <p>
            Tugas {STUDENT_INFO.course}, di-deploy di Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}
