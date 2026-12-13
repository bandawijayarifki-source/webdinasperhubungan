"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, HelpCircle, Search } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicContent } from "@/lib/types";

export default function FaqPage() {
  const [faqs, setFaqs] = useState<PublicContent[]>([]);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        const list: PublicContent[] = data.faqs || [];
        setFaqs(list);
        if (list[0]) setOpenId(list[0].id);
      });
  }, []);

  const filtered = faqs.filter((f) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return f.title.toLowerCase().includes(q) || f.body.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div>
          <div className="text-xs font-bold text-[#245A91] uppercase tracking-wider mb-1">
            Pusat Informasi
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#173B67]">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Temukan jawaban mengenai tata cara pelaporan, pendaftaran akun, privasi pelapor, dan
            pelacakan laporan.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari pertanyaan FAQ..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-[#173B67] hover:bg-[#EAF3FB]/50 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2.5 text-sm sm:text-base">
                    <HelpCircle className="w-4 h-4 text-[#245A91] shrink-0" />
                    {faq.title}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.body}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#EAF3FB] border border-blue-200 p-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#173B67]">
            Masih mengalami kendala akun atau butuh bantuan?
          </span>
          <Link
            href="/kanal-resmi/pusat-bantuan"
            className="px-4 py-2 rounded-xl bg-[#173B67] text-white text-xs font-bold hover:bg-[#245A91]"
          >
            Buka Pusat Bantuan & Email
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

