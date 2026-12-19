"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckCircleIcon,
  SparkleIcon,
  XIcon,
} from "@/components/icons";
import { SELECT_CHALET_EVENT } from "@/components/BookingForm";
import { getChaletById, arabicTime } from "@/lib/chalets";

/** Pre-select the dome in the booking form, then scroll there. */
function openBooking() {
  window.dispatchEvent(new CustomEvent(SELECT_CHALET_EVENT, { detail: "rocky-vip" }));
  document.querySelector("#booking")?.scrollIntoView({ behavior: "smooth" });
}

/** Launch badges — module level so its identity is stable across renders. */
function Badges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 bg-gold-400 text-charcoal text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow-[0_3px_14px_rgba(197,160,89,0.45)]">
        <SparkleIcon className="w-3.5 h-3.5" />
        جديد الآن
      </span>
      <span className="inline-flex items-center bg-gold-300/20 text-gold-600 border border-gold-300/50 text-[11px] font-bold px-3 py-1.5 rounded-full">
        VIP
      </span>
      <span className="inline-flex items-center bg-stone-800/8 text-charcoal border border-stone-800/15 text-[11px] font-semibold px-3 py-1.5 rounded-full">
        رقم 120
      </span>
    </div>
  );
}

export default function RockyDomeSection() {
  const dome = getChaletById("rocky-vip");
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = dome?.images.length ?? 0;
  const go   = (i: number) => setActive((i + count) % count);
  const next = () => setActive((a) => (a + 1) % count);
  const prev = () => setActive((a) => (a - 1 + count) % count);

  // Keyboard control while the lightbox is open. Uses the functional setState
  // form so the effect depends only on values, never on callbacks.
  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(false);
      // RTL: ArrowLeft advances, ArrowRight goes back.
      if (e.key === "ArrowLeft") setActive((a) => (a + 1) % count);
      if (e.key === "ArrowRight") setActive((a) => (a - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoomed, count]);

  if (!dome) return null;

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    // RTL-friendly, same threshold as the chalet cards' carousel.
    if (dx < -40) next();
    else if (dx > 40) prev();
    touchStartX.current = null;
  };

  return (
    <section
      id="rocky-dome"
      className="py-14 lg:py-24 bg-gradient-to-b from-[#F6F2EA] via-ivory to-sand-50 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="text-center mb-9 lg:mb-12"
        >
          <p className="text-gold-400 text-sm font-semibold tracking-widest uppercase mb-4">
            إطلاق جديد
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal mb-2 leading-snug">
            القبة المالديفية الصخرية VIP
            <span className="text-gold-500"> | 120</span>
          </h2>
          <p className="text-brown-400/80 text-xs tracking-[0.18em] uppercase mb-5">
            {dome.nameEn}
          </p>
          <span className="gold-divider mx-auto mb-6" />
          <p className="text-brown-400 text-base lg:text-lg max-w-2xl mx-auto leading-relaxed">
            {dome.description}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">

          {/* ── Gallery ─────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="w-full min-w-0 max-w-[430px] mx-auto lg:max-w-none"
          >
            {/*
              object-contain on a stone backdrop: the photos are 9:16 portrait and
              the brief forbids cropping architectural detail, so the frame letterboxes
              rather than cuts.
            */}
            <div
              className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden bg-gradient-to-br from-[#2C2823] to-[#17140F] ring-1 ring-gold-300/25 shadow-[0_8px_34px_rgba(61,43,31,0.16)] select-none"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {dome.images.map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  alt={`${dome.name} — صورة ${i + 1}`}
                  fill
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  // 01-main is the first thing a visitor should see; the rest wait.
                  priority={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                  className={`object-contain transition-opacity duration-500 ${
                    i === active ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden={i === active ? undefined : true}
                  draggable={false}
                />
              ))}

              {/* Zoom — the whole frame is clickable, with a visible affordance */}
              <button
                type="button"
                onClick={() => setZoomed(true)}
                aria-label="تكبير الصورة"
                className="absolute inset-0 z-10 cursor-zoom-in"
              />
              <span className="pointer-events-none absolute top-3 right-3 z-20 text-[11px] font-semibold text-white/85 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5">
                اضغط للتكبير
              </span>

              {/* Counter */}
              <span className="pointer-events-none absolute top-3 left-3 z-20 text-[11px] font-bold text-white bg-black/45 backdrop-blur-sm rounded-full px-3 py-1.5 tabular-nums">
                {active + 1} / {count}
              </span>

              {/* Arrows */}
              <button
                type="button"
                onClick={prev}
                aria-label="الصورة السابقة"
                className="absolute top-1/2 right-2 -translate-y-1/2 z-20 w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition-colors"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="الصورة التالية"
                className="absolute top-1/2 left-2 -translate-y-1/2 z-20 w-9 h-9 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Thumbnails */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {dome.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`اذهب إلى الصورة ${i + 1}`}
                  aria-current={i === active}
                  className={`relative flex-shrink-0 w-12 h-16 rounded-lg overflow-hidden transition-all duration-200 ${
                    i === active
                      ? "ring-2 ring-gold-400 opacity-100"
                      : "ring-1 ring-sand-300 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="48px"
                    loading="lazy"
                    className="object-cover"
                    draggable={false}
                  />
                </button>
              ))}
            </div>
          </motion.div>

          {/* ── Details ─────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="min-w-0"
          >
            <Badges />

            {/* Features */}
            <h3 className="font-serif text-xl text-charcoal mt-7 mb-4">المميزات</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
              {dome.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-brown-400">
                  <CheckCircleIcon className="w-4 h-4 text-palm-500 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            {/* Packages */}
            <h3 className="font-serif text-xl text-charcoal mt-8 mb-4">الباقات والفترات</h3>
            <div className="space-y-3">
              {dome.periods.map((p) => (
                <div
                  key={p.label}
                  className="rounded-2xl border border-sand-200 bg-white/70 px-4 py-3.5"
                >
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <span className="font-semibold text-charcoal text-sm">{p.label}</span>
                    <span className="font-bold text-gold-600 text-lg tabular-nums">
                      {p.price.toLocaleString("en-US")}
                      <span className="font-normal text-brown-400 text-xs"> ريال</span>
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {p.slots?.map((sl) => (
                      <li
                        key={sl.checkIn}
                        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-brown-400"
                      >
                        <span className="w-1 h-1 rounded-full bg-gold-400 flex-shrink-0" />
                        {arabicTime(sl.checkIn)} إلى {arabicTime(sl.checkOut)}
                        {sl.nextDay && (
                          <span className="text-brown-400/70">(اليوم التالي)</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={openBooking}
              className="mt-7 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gold-500 hover:bg-gold-400 text-white font-bold text-base px-8 py-4 rounded-2xl shadow-[0_4px_20px_rgba(168,136,62,0.28)] hover:shadow-[0_6px_28px_rgba(168,136,62,0.38)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              احجز القبة الصخرية
            </button>
            <p className="text-xs text-brown-400/80 mt-3 leading-relaxed">
              يتم تأكيد التوفر النهائي عبر واتساب.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ── Lightbox ──────────────────────────────────────────────────────── */}
      {zoomed && (
        <div
          className="fixed inset-0 z-[70] bg-black/92 flex items-center justify-center"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label={`${dome.name} — معرض الصور`}
        >
          {/* Click anywhere outside the photo to close */}
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="إغلاق المعرض"
            className="absolute inset-0 cursor-zoom-out"
          />

          <div className="relative z-10 w-full h-full flex items-center justify-center p-4 pointer-events-none">
            <div className="relative w-full h-full max-w-3xl">
              <Image
                src={dome.images[active]}
                alt={`${dome.name} — صورة ${active + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
                draggable={false}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="إغلاق المعرض"
            className="absolute top-4 left-4 z-20 w-10 h-10 flex items-center justify-center rounded-full bg-white/12 hover:bg-white/25 text-white transition-colors"
          >
            <XIcon className="w-4 h-4" />
          </button>

          <span className="absolute top-5 right-5 z-20 text-xs font-bold text-white/90 bg-white/12 rounded-full px-3 py-2 tabular-nums">
            {active + 1} / {count}
          </span>

          <button
            type="button"
            onClick={prev}
            aria-label="الصورة السابقة"
            className="absolute top-1/2 right-3 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-white/12 hover:bg-white/25 text-white transition-colors"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="الصورة التالية"
            className="absolute top-1/2 left-3 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-white/12 hover:bg-white/25 text-white transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );
}
