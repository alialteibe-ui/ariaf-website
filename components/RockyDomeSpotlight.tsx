"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { SparkleIcon, XIcon, ChevronLeftIcon } from "@/components/icons";
import { getChaletById } from "@/lib/chalets";

/**
 * Launch spotlight for the Rocky Maldives Dome 120.
 *
 * Sits as a fixed overlay on top of the Hero image so the Hero itself is never
 * modified, resized or pushed down, and its background stays exactly as it is.
 *
 * Vertical placement is bounded by the Hero's own geometry:
 *   navbar (fixed, h-20)      ends    80px
 *   this card         88px →  ~200px
 *   Hero <h1>                 starts 196px on mobile; on sm+ the Hero centres
 *                             its content vertically, leaving the top band free
 *
 * So it overlaps only the Hero's decorative location badge — never the headline,
 * the description or the two CTA buttons. It is not a modal: the page stays
 * fully usable behind it and it can be dismissed.
 */
export default function RockyDomeSpotlight() {
  const dome = getChaletById("rocky-vip");
  const [dismissed, setDismissed] = useState(false);

  if (!dome || dismissed) return null;

  const goToDome = () =>
    document.querySelector("#rocky-dome")?.scrollIntoView({ behavior: "smooth" });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
        className="fixed z-40 top-[84px] sm:top-[88px] left-0 right-0 flex justify-center px-3 sm:px-6 pointer-events-none"
      >
        <div className="pointer-events-auto relative w-full max-w-[420px] sm:max-w-xl lg:max-w-2xl overflow-hidden rounded-2xl bg-gradient-to-bl from-[#3A352C] via-[#2A2620] to-[#17140F] ring-1 ring-gold-300/40 shadow-[0_10px_38px_rgba(10,6,2,0.50)] p-2.5 sm:p-3">

          {/* Soft gold glow — one cheap blurred element, no animation */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-10 -left-8 w-40 h-40 rounded-full bg-gold-400/12 blur-2xl"
          />

          <div className="relative flex items-stretch gap-3 sm:gap-4">

            {/* 01-main — the first image a visitor sees */}
            <div className="relative flex-shrink-0 w-[62px] h-[88px] sm:w-[92px] sm:h-[124px] rounded-xl overflow-hidden ring-1 ring-gold-300/25">
              <Image
                src={dome.images[0]}
                alt={dome.name}
                fill
                sizes="(max-width: 640px) 62px, 92px"
                priority
                className="object-cover"
                draggable={false}
              />
            </div>

            {/* Copy */}
            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="inline-flex items-center gap-1 bg-gold-400 text-charcoal text-[9px] sm:text-[10px] font-extrabold px-2 py-[3px] rounded-full">
                    <SparkleIcon className="w-2.5 h-2.5" />
                    جديد الآن
                  </span>
                  <span className="inline-flex items-center border border-gold-300/50 text-gold-300 text-[9px] sm:text-[10px] font-bold px-2 py-[3px] rounded-full">
                    VIP
                  </span>
                </div>

                <h2 className="font-serif text-ivory text-[13px] sm:text-lg lg:text-xl leading-snug">
                  القبة المالديفية الصخرية VIP
                  <span className="text-gold-300"> | 120</span>
                </h2>

                <p className="hidden sm:block text-sand-100/75 text-xs lg:text-sm mt-1 leading-relaxed">
                  تجربة جديدة من الفخامة والاسترخاء وسط نخيل الأحساء
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 mt-1.5">
                <p className="text-sand-100 text-[11px] sm:text-sm font-semibold whitespace-nowrap">
                  تبدأ من
                  <span className="text-gold-300 font-extrabold text-sm sm:text-lg mx-1 tabular-nums">
                    {dome.priceFrom}
                  </span>
                  ريال
                </p>

                <button
                  type="button"
                  onClick={goToDome}
                  className="flex-shrink-0 inline-flex items-center gap-1 bg-gold-400 hover:bg-gold-300 text-charcoal font-bold text-[10px] sm:text-sm max-[359px]:px-2 px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                >
                  اكتشف القبة الجديدة
                  <ChevronLeftIcon className="w-3 h-3 sm:w-4 sm:h-4 max-[359px]:hidden" />
                </button>
              </div>
            </div>

            {/* Dismiss — deliberately quiet */}
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="إغلاق إعلان القبة الجديدة"
              className="absolute top-0 left-0 w-6 h-6 flex items-center justify-center rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors"
            >
              <XIcon className="w-3 h-3" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
