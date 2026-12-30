"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/types/database";

export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  if (faqs.length === 0) return null;

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-t border-white/[0.06] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-chestnut">
            CÂU HỎI THƯỜNG GẶP
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cream sm:text-5xl">
            Điều bạn nên{" "}
            <span className="font-serif font-normal italic text-chestnut">
              biết trước khi thuê.
            </span>
          </h2>
        </div>

        <div className="mt-10 divide-y divide-white/[0.08] rounded-3xl border border-white/[0.08] bg-white/[0.02] px-6 sm:px-8">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-medium text-cream sm:text-base">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/12 text-chestnut transition-transform duration-200 ${
                      isOpen ? "rotate-45 border-chestnut/50 bg-chestnut/15" : ""
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                {isOpen ? (
                  <p className="mt-3.5 pr-10 text-sm leading-relaxed text-cream-muted">
                    {faq.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
