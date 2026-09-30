"use client";

import { CafeLogo } from "@/components/cafe-logo";
import {
  formatCalories,
  formatPrice,
  type PublicMenuCategory,
  type PublicMenuItem,
} from "@/lib/menu";
import { motion, useReducedMotion } from "framer-motion";
import {
  Cake,
  Coffee,
  Croissant,
  CupSoda,
  Flame,
  Leaf,
  MapPin,
  Sparkles,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Kahveler: Coffee,
  İmzalar: Sparkles,
  Çaylar: Leaf,
  Soğuklar: CupSoda,
  Kahvaltı: Croissant,
  Mutfak: Utensils,
  Tatlılar: Cake,
};

const STICKY_OFFSET = 132;
const POWERED_BY = "Studio";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: InstagramIcon,
  },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: FacebookIcon,
  },
  {
    label: "Haritada aç",
    href: "https://maps.google.com/?q=BK+Cafe+Restaurant",
    icon: MapPin,
  },
];

export function MenuBoard({ categories }: { categories: PublicMenuCategory[] }) {
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lockRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");

  useEffect(() => {
    const header = headerRef.current;
    if (!header || categories.length === 0) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const shrink = Math.min(window.scrollY / 88, 1);
      header.style.setProperty("--shrink", shrink.toFixed(3));

      if (lockRef.current) return;

      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 32;
      if (nearBottom) {
        const lastId = categories[categories.length - 1].id;
        setActiveId((current) => (current === lastId ? current : lastId));
        return;
      }

      const marker = header.offsetHeight + 32;
      let nextId = categories[0].id;
      for (const category of categories) {
        const section = document.getElementById(category.id);
        if (!section) continue;
        if (section.getBoundingClientRect().top <= marker) nextId = category.id;
      }
      setActiveId((current) => (current === nextId ? current : nextId));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [categories]);

  useEffect(() => {
    const scroller = navRef.current;
    const tab = tabRefs.current[activeId];
    if (!scroller || !tab) return;
    const left = tab.offsetLeft - scroller.clientWidth / 2 + tab.clientWidth / 2;
    scroller.scrollTo({
      left,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeId, reduceMotion]);

  function selectCategory(id: string) {
    const section = document.getElementById(id);
    const header = headerRef.current;
    if (!section || !header) return;

    setActiveId(id);
    lockRef.current = true;

    const top =
      section.getBoundingClientRect().top + window.scrollY - STICKY_OFFSET;
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: reduceMotion ? "auto" : "smooth",
    });

    const release = () => {
      const aligned =
        section.getBoundingClientRect().top +
        window.scrollY -
        header.offsetHeight -
        8;
      const delta = Math.abs(window.scrollY - aligned);
      if (delta > 16) {
        window.scrollTo({ top: Math.max(aligned, 0), behavior: "auto" });
      }
      window.setTimeout(() => {
        lockRef.current = false;
      }, 60);
    };

    if ("onscrollend" in window) {
      window.addEventListener("scrollend", release, { once: true });
    }
    window.setTimeout(release, 800);
  }

  return (
    <div className="relative min-h-dvh w-full">
      <header ref={headerRef} className="menu-sticky sticky top-0 z-40">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-2 h-40 w-40 -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(193,154,107,0.28), transparent 68%)",
            opacity: "calc(1 - var(--shrink))",
          }}
        />
        <div className="logo-slot relative mx-auto">
          <CafeLogo className="h-full w-full" />
        </div>
        <div className="menu-title">
          <h1 className="text-[1.65rem] leading-none font-semibold tracking-tight text-[#1C1916] md:text-[1.85rem]">
            BK Kafe
          </h1>
          <p className="mt-1.5 text-[13px] font-medium tracking-wide text-[#6F675E]">
            1982&apos;den beri
          </p>
        </div>

        <nav aria-label="Menü kategorileri" className="mt-3">
          <div
            ref={navRef}
            role="tablist"
            className="no-scrollbar mx-auto flex w-full max-w-6xl gap-1.5 overflow-x-auto px-4 pb-3 md:justify-center md:gap-2 md:px-8"
          >
            {categories.map((category) => {
              const selected = category.id === activeId;
              return (
                <button
                  key={category.id}
                  ref={(node) => {
                    tabRefs.current[category.id] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls={category.id}
                  onClick={() => selectCategory(category.id)}
                  className={`relative shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium tracking-normal transition-colors duration-300 ${
                    selected ? "text-[#C19A6B]" : "text-[#3F3832]"
                  }`}
                >
                  {selected ? (
                    <motion.span
                      layoutId="active-category"
                      className="absolute inset-0 rounded-full bg-[#141210]"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 34 }
                      }
                    />
                  ) : null}
                  <span className="relative z-10">{category.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-6 md:px-8">
        {categories.length === 0 ? (
          <p className="px-1 pt-10 text-center text-sm leading-relaxed text-[#6F675E]">
            Menü şu an boş. Ürünler yönetim panelinden eklendiğinde burada görünür.
          </p>
        ) : null}
        {categories.map((category) => {
          const CategoryIcon = CATEGORY_ICONS[category.label] ?? Coffee;
          return (
          <section
            key={category.id}
            id={category.id}
            aria-labelledby={`tab-${category.id}`}
            className="menu-section pt-8"
          >
            <div className="mb-4 flex items-end justify-between gap-4 px-0.5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#141210] text-[#E6DC96]">
                    <CategoryIcon className="size-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <h2 className="text-[1.65rem] leading-none font-semibold tracking-tight text-[#1C1916] md:text-[1.85rem]">
                    {category.label}
                  </h2>
                </div>
                <div className="mt-3 h-0.5 w-14 rounded-full bg-[#C19A6B]" />
              </div>
              <p className="pb-1 text-sm font-medium text-[#6F675E] tabular-nums">
                {category.items.length} ürün
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {category.items.map((item, index) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  index={index}
                  priority={category.id === categories[0]?.id && index < 2}
                />
              ))}
            </div>
          </section>
          );
        })}
      </main>

      <footer className="px-6 pt-14 pb-[max(2.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto h-px w-12 bg-[#C19A6B]" />
        <div className="mx-auto mt-7 w-[4.5rem]">
          <CafeLogo className="h-[4.5rem] w-[4.5rem]" />
        </div>
        <p className="mt-4 text-center text-[1.35rem] leading-none font-semibold tracking-tight text-[#1C1916]">
          BK Cafe Restaurant
        </p>
        <p className="mt-2 text-center text-[13px] tracking-wide text-[#6F675E]">
          Premium kalite · 1982
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="flex size-10 items-center justify-center rounded-full border border-[#C19A6B]/40 text-[#A68456] transition-colors duration-300 hover:border-[#141210] hover:bg-[#141210] hover:text-[#C19A6B]"
            >
              <link.icon className="size-4" strokeWidth={1.75} aria-hidden />
            </a>
          ))}
        </div>
        <p className="mt-10 text-center text-xs font-medium tracking-wide text-[#A3988C]">
          {POWERED_BY} tarafından
        </p>
      </footer>
    </div>
  );
}

function MenuCard({
  item,
  index,
  priority,
}: {
  item: PublicMenuItem;
  index: number;
  priority: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: 0.55,
              delay: Math.min(index * 0.04, 0.24),
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className="group"
    >
      <div className="flex gap-4 rounded-2xl bg-white p-3 shadow-[0_18px_44px_-22px_rgba(72,46,18,0.38),0_2px_8px_-4px_rgba(72,46,18,0.08)] ring-1 ring-[#1C1916]/[0.06] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 md:gap-5 md:p-4">
        <div className="relative size-28 shrink-0 overflow-hidden rounded-xl bg-[#E8E0D2] md:size-36">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(min-width: 768px) 144px, 112px"
              priority={priority}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-0.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[1.05rem] leading-snug font-semibold tracking-tight text-[#1C1916] md:text-lg">
              {item.name}
            </h3>
            <p className="menu-price shrink-0 text-lg leading-none font-semibold tracking-tight text-[#8C6840] tabular-nums lining-nums md:text-xl">
              <span className="mr-0.5 text-[0.72em] font-medium">₺</span>
              {formatPrice(item.price)}
            </p>
          </div>
          {formatCalories(item.calories) ? (
            <p className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#6F675E] tabular-nums lining-nums">
              <Flame className="size-3.5 text-[#8C6840]" strokeWidth={1.75} aria-hidden />
              <span>{formatCalories(item.calories)}</span>
            </p>
          ) : null}
          <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-[#6F675E]">
            {item.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

function InstagramIcon({
  className,
  strokeWidth = 1.75,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17.2" cy="6.8" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({
  className,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M14.3 20.5v-6.2h2.1l.32-2.45h-2.42V10.3c0-.7.2-1.18 1.2-1.18h1.3V6.7c-.22-.03-1-.1-1.9-.1-1.88 0-3.16 1.15-3.16 3.26v1.99H9.3v2.45h2.44v6.2h2.56Z"
      />
    </svg>
  );
}
