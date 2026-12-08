"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, ShoppingBag, Menu, X } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#563b2b]/10 bg-[#faf6ef]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-black tracking-tight text-[#563b2b]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#563b2b] text-white">
            <Flame size={18} />
          </span>
          <span>KebabKita</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#563b2b] md:flex">
          <Link
            href="/"
            className="whitespace-nowrap transition hover:text-[#c77b42]"
          >
            Beranda
          </Link>
          <Link
            href="/#menu"
            className="whitespace-nowrap transition hover:text-[#c77b42]"
          >
            Menu
          </Link>
          <Link
            href="/#tentang"
            className="whitespace-nowrap transition hover:text-[#c77b42]"
          >
            Tentang Kami
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/keranjang"
            className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[#563b2b] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#c77b42]"
          >
            <ShoppingBag size={16} />
            <span>Keranjang</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu navigasi"
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#563b2b] transition hover:bg-[#f0e5d5] md:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#563b2b]/10 bg-[#faf6ef] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-semibold text-[#563b2b]">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="py-1 transition hover:text-[#c77b42]"
            >
              Beranda
            </Link>
            <Link
              href="/#menu"
              onClick={() => setMenuOpen(false)}
              className="py-1 transition hover:text-[#c77b42]"
            >
              Menu
            </Link>
            <Link
              href="/#tentang"
              onClick={() => setMenuOpen(false)}
              className="py-1 transition hover:text-[#c77b42]"
            >
              Tentang Kami
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}