"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  Check,
  ChevronDown,
  Clock,
  Droplets,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { telHref } from "@/lib/format";
import type { SiteData } from "@/lib/types";
import { AdminTrigger } from "./AdminTrigger";
import { BeforeAfter } from "./BeforeAfter";
import { LeadForm } from "./LeadForm";
import { Logo } from "./Logo";
import { MaxIcon, VkIcon } from "./icons";

const FEATURE_ICONS = [ShieldCheck, Sparkles, Truck, Droplets, Award, Clock];
const NAV = [
  { href: "#services", label: "Услуги" },
  { href: "#works", label: "До и после" },
  { href: "#about", label: "О нас" },
  { href: "#reviews", label: "Отзывы" },
  { href: "#faq", label: "Вопросы" },
  { href: "#contacts", label: "Контакты" },
];

function SectionTitle({ title, sub, light = false }: { title: string; sub?: string; light?: boolean }) {
  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl lg:text-5xl">{title}</h2>
      {sub && <p className={`mt-3 text-lg ${light ? "text-neutral-300" : "text-neutral-600"}`}>{sub}</p>}
    </div>
  );
}

export function SiteClient({ data, isAdmin }: { data: SiteData; isAdmin: boolean }) {
  const { settings: s, services, photos, reviews } = data;
  const [booking, setBooking] = useState<{ open: boolean; service: string }>({ open: false, service: "" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const tel = telHref(s.phone);
  const markSrc = s.logoMark || s.logo;
  const serviceNames = services.map((item) => item.title);
  const openBooking = (service = "") => setBooking({ open: true, service });
  const closeBooking = () => setBooking({ open: false, service: "" });

  useEffect(() => {
    if (!booking.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBooking({ open: false, service: "" });
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [booking.open]);

  const extraLinks = [
    { href: s.telegram, label: "Telegram" },
    { href: s.whatsapp, label: "WhatsApp" },
  ].filter((item) => item.href);

  return (
    <div id="top" className="min-h-screen bg-white text-ink">
      {/* Шапка */}
      <header className="sticky top-0 z-30 border-b-3 border-ink bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-3">
            <Logo src={markSrc} variant="mark" className="h-12 w-auto" />
            <span className="leading-tight">
              <span className="block font-display text-xl font-extrabold uppercase tracking-tight">{s.brand}</span>
              <span className="hidden text-xs text-neutral-600 2xl:block">{s.tagline}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-5 font-semibold lg:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="whitespace-nowrap transition-colors hover:text-brand">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a href={tel} className="whitespace-nowrap font-display text-sm font-bold hover:text-brand xl:text-base">
              {s.phoneDisplay}
            </a>
            {s.vk && (
              <a href={s.vk} target="_blank" rel="noopener noreferrer" aria-label="Мы ВКонтакте" className="transition-transform hover:scale-105">
                <VkIcon className="h-10 w-10" />
              </a>
            )}
            {s.max && (
              <a href={s.max} target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX" className="transition-transform hover:scale-105">
                <MaxIcon className="h-10 w-10" />
              </a>
            )}
            <button
              onClick={() => openBooking()}
              className="btn-brutal whitespace-nowrap rounded-xl bg-brand px-4 py-2.5 font-display text-sm font-bold text-white"
            >
              Вызвать мастера
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a href={tel} aria-label="Позвонить" className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-sun">
              <Phone className="h-5 w-5" />
            </a>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Меню"
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t-3 border-ink bg-white px-4 py-5 md:hidden">
            <nav className="flex flex-col gap-3 font-display text-lg font-bold">
              {NAV.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href={tel} className="font-display text-lg font-extrabold">
                {s.phoneDisplay}
              </a>
              {s.vk && (
                <a href={s.vk} target="_blank" rel="noopener noreferrer" aria-label="ВКонтакте">
                  <VkIcon className="h-10 w-10" />
                </a>
              )}
              {s.max && (
                <a href={s.max} target="_blank" rel="noopener noreferrer" aria-label="MAX">
                  <MaxIcon className="h-10 w-10" />
                </a>
              )}
            </div>
            <button
              onClick={() => {
                setMenuOpen(false);
                openBooking();
              }}
              className="btn-brutal mt-4 w-full rounded-xl bg-brand py-3 font-display font-bold text-white"
            >
              Вызвать мастера
            </button>
          </div>
        )}
      </header>

      {/* Главный экран */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            {s.heroBadge && (
              <span className="mb-5 inline-block rounded-full border-2 border-ink bg-sun px-3.5 py-1 text-sm font-bold">
                {s.heroBadge}
              </span>
            )}
            <h1 className="font-display text-4xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {s.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-neutral-700 sm:text-xl">{s.heroSubtitle}</p>
            <ul className="mt-6 space-y-2.5">
              {s.heroBullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-brand text-white">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span className="text-base font-semibold sm:text-lg">{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => openBooking()}
                className="btn-brutal rounded-2xl bg-brand px-7 py-4 font-display text-base font-bold text-white sm:text-lg"
              >
                Заказать чистку
              </button>
              <a
                href={tel}
                className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-4 font-display text-base font-bold sm:text-lg"
              >
                <Phone className="h-5 w-5 text-brand" />
                {s.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="brutal aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-100">
              {s.heroImage && <img src={s.heroImage} alt="Химчистка мягкой мебели" className="h-full w-full object-cover" />}
            </div>
            <div className="absolute -bottom-6 left-3 rotate-[-5deg] rounded-full border-3 border-ink bg-white p-1 shadow-[4px_4px_0_#111] sm:-left-6">
              <Logo src={s.logo} className="h-24 w-24 sm:h-32 sm:w-32" />
            </div>
          </div>
        </div>
      </section>

      {/* Услуги */}
      <section id="services" className="border-y-3 border-ink bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title={s.servicesTitle} sub={s.servicesSubtitle} />
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article key={service.id} className="brutal flex flex-col overflow-hidden rounded-3xl bg-white">
                <div className="relative aspect-[4/3] border-b-3 border-ink bg-neutral-100">
                  {service.image && (
                    <img src={service.image} alt={service.title} className="h-full w-full object-cover" />
                  )}
                  {service.badge && (
                    <span className="absolute left-3 top-3 rounded-full border-2 border-ink bg-sun px-3 py-1 text-xs font-bold uppercase">
                      {service.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl font-extrabold uppercase">{service.title}</h3>
                  <p className="mt-2 flex-1 text-neutral-700">{service.description}</p>
                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div>
                      <div className="whitespace-nowrap font-display text-xl font-extrabold text-brand sm:text-2xl">
                        {service.price}
                      </div>
                      {service.unit && <div className="text-sm text-neutral-500">{service.unit}</div>}
                    </div>
                    <button
                      onClick={() => openBooking(service.title)}
                      className="btn-brutal rounded-xl bg-ink px-5 py-2.5 font-display font-bold text-white"
                    >
                      Заказать
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {s.priceNote && <p className="mt-6 max-w-3xl text-sm text-neutral-500">{s.priceNote}</p>}
        </div>
      </section>

      {/* Этапы работы */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title={s.stepsTitle} />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {s.steps.map((step, i) => (
              <div key={i} className="brutal-sm relative rounded-3xl bg-white p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-3 border-ink bg-sun font-display text-xl font-extrabold">
                  {i + 1}
                </div>
                <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-neutral-700">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Преимущества */}
      <section className="bg-ink py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title={s.featuresTitle} light />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {s.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
              return (
                <div key={i} className="rounded-3xl border-3 border-white/20 bg-white/5 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-ink bg-sun text-ink">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{feature.title}</h3>
                  <p className="mt-2 text-neutral-300">{feature.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* До и после */}
      <section id="works" className="border-b-3 border-ink bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle title={s.galleryTitle} sub={s.gallerySubtitle} />
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {photos.map((photo) => (
              <figure key={photo.id} className="brutal overflow-hidden rounded-3xl bg-white">
                {photo.beforeImage ? (
                  <BeforeAfter before={photo.beforeImage} after={photo.image} alt={photo.caption || "Результат чистки"} />
                ) : (
                  <div className="aspect-[4/3] bg-neutral-100">
                    <img src={photo.image} alt={photo.caption} className="h-full w-full object-cover" />
                  </div>
                )}
                {(photo.caption || photo.category) && (
                  <figcaption className="flex items-center gap-3 border-t-3 border-ink p-5">
                    {photo.category && (
                      <span className="shrink-0 rounded-full border-2 border-ink bg-sun px-2.5 py-0.5 text-xs font-bold uppercase">
                        {photo.category}
                      </span>
                    )}
                    <span className="font-semibold">{photo.caption}</span>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* О нас */}
      <section id="about" className="border-b-3 border-ink bg-sun py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <Logo src={s.logo} className="h-auto w-64 rounded-3xl border-3 border-ink bg-white p-4 shadow-[6px_6px_0_#111] sm:w-80" />
          </div>
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl lg:text-5xl">
              {s.aboutTitle}
            </h2>
            <p className="mt-5 whitespace-pre-line text-lg leading-relaxed sm:text-xl">{s.aboutText}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                onClick={() => openBooking()}
                className="btn-brutal rounded-2xl bg-brand px-7 py-4 font-display font-bold text-white"
              >
                Оставить заявку
              </button>
              {s.vk && (
                <a
                  href={s.vk}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brutal inline-flex items-center gap-2.5 rounded-2xl bg-white px-6 py-4 font-display font-bold"
                >
                  <VkIcon className="h-7 w-7" />
                  Мы ВКонтакте
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Отзывы */}
      {reviews.length > 0 && (
        <section id="reviews" className="bg-paper py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionTitle title={s.reviewsTitle} />
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {reviews.map((review) => (
                <div key={review.id} className="brutal-sm flex flex-col rounded-3xl bg-white p-6">
                  <div className="flex gap-1 text-brand">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-brand" />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-neutral-700">«{review.text}»</p>
                  <div className="mt-5 border-t-2 border-neutral-200 pt-4">
                    <div className="font-display font-bold">{review.author}</div>
                    {review.date && <div className="text-sm text-neutral-500">{review.date}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Вопросы */}
      {s.faq.length > 0 && (
        <section id="faq" className="border-t-3 border-ink bg-white py-16 md:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <SectionTitle title={s.faqTitle} />
            <div className="mt-8 space-y-4">
              {s.faq.map((item, i) => (
                <div key={i} className="brutal-sm overflow-hidden rounded-2xl bg-white">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    aria-expanded={openFaq === i}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg font-bold"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-6 w-6 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === i && <div className="px-6 pb-5 leading-relaxed text-neutral-700">{item.a}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Контакты */}
      <section id="contacts" className="border-t-3 border-ink bg-brand py-16 text-white md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-extrabold uppercase sm:text-4xl lg:text-5xl">{s.contactTitle}</h2>
            <p className="mt-4 text-lg text-white/90">{s.contactSubtitle}</p>
            <a
              href={tel}
              className="mt-8 inline-flex items-center gap-3 font-display text-2xl font-extrabold hover:underline sm:text-4xl"
            >
              <Phone className="h-8 w-8 shrink-0" />
              {s.phoneDisplay}
            </a>
            <div className="mt-6 space-y-2 text-white/90">
              {s.city && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 shrink-0" />
                  {s.city}
                </p>
              )}
              {s.workHours && (
                <p className="flex items-center gap-2">
                  <Clock className="h-5 w-5 shrink-0" />
                  {s.workHours}
                </p>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {s.vk && (
                <a
                  href={s.vk}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brutal inline-flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3 font-display font-bold text-ink"
                >
                  <VkIcon className="h-7 w-7" />
                  ВКонтакте
                </a>
              )}
              {s.max && (
                <a
                  href={s.max}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brutal inline-flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3 font-display font-bold text-ink"
                >
                  <MaxIcon className="h-7 w-7" />
                  Связаться с нами в MAX
                </a>
              )}
              {extraLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-display font-bold text-ink"
                >
                  <ExternalLink className="h-5 w-5" />
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="brutal rounded-3xl bg-white p-6 text-ink sm:p-8">
              <h3 className="font-display text-2xl font-extrabold uppercase">Оставить заявку</h3>
              <p className="mt-1 text-neutral-600">Перезвоним и согласуем удобное время</p>
              <div className="mt-5">
                <LeadForm services={serviceNames} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Подвал */}
      <footer className="bg-ink pb-28 pt-12 text-white md:pb-12">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <div data-admin-trigger className="inline-block">
              <Logo src={markSrc} variant="mark" className="h-16 w-auto rounded-2xl bg-white p-1.5" />
            </div>
            <p className="mt-4 max-w-sm text-neutral-300">{s.footerText}</p>
          </div>
          <nav className="space-y-2 md:col-span-3">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="block text-neutral-300 transition-colors hover:text-sun">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="space-y-3 md:col-span-4">
            <a href={tel} className="block font-display text-xl font-extrabold hover:text-sun">
              {s.phoneDisplay}
            </a>
            {s.workHours && <p className="text-neutral-300">{s.workHours}</p>}
            {s.email && <p className="text-neutral-300">{s.email}</p>}
            <div className="flex items-center gap-3">
              {s.vk && (
                <a href={s.vk} target="_blank" rel="noopener noreferrer" aria-label="ВКонтакте">
                  <VkIcon className="h-10 w-10" />
                </a>
              )}
              {s.max && (
                <a href={s.max} target="_blank" rel="noopener noreferrer" aria-label="MAX">
                  <MaxIcon className="h-10 w-10" />
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-white/15 px-4 pt-6 text-sm text-neutral-400 sm:px-6">
          <span>
            © {new Date().getFullYear()} {s.brand}. {s.tagline}.
          </span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {s.legal && <span>{s.legal}</span>}
            <Link href="/privacy" prefetch={false} className="hover:text-sun">
              Политика обработки персональных данных
            </Link>
          </span>
        </div>
      </footer>

      {/* Мобильная панель */}
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 gap-2 border-t-3 border-ink bg-white px-3 py-2 md:hidden">
        <a href={tel} className="flex flex-col items-center rounded-xl bg-ink py-1.5 text-xs font-bold text-white">
          <Phone className="mb-0.5 h-5 w-5" />
          Позвонить
        </a>
        {s.vk && (
          <a
            href={s.vk}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center rounded-xl border-2 border-ink py-1.5 text-xs font-bold"
          >
            <VkIcon className="mb-0.5 h-5 w-5" />
            ВК
          </a>
        )}
        {s.max && (
          <a
            href={s.max}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center rounded-xl border-2 border-ink py-1.5 text-xs font-bold"
          >
            <MaxIcon className="mb-0.5 h-5 w-5" />
            MAX
          </a>
        )}
        <button
          onClick={() => openBooking()}
          className="flex flex-col items-center rounded-xl border-2 border-ink bg-brand py-1.5 text-xs font-bold text-white"
        >
          <MessageCircle className="mb-0.5 h-5 w-5" />
          Заявка
        </button>
      </div>

      {/* Модальное окно заказа */}
      {booking.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeBooking();
          }}
        >
          <div className="brutal relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 sm:p-8">
            <button
              onClick={closeBooking}
              aria-label="Закрыть"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink hover:bg-sun"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-2xl font-extrabold uppercase">Заказать чистку</h3>
            <p className="mt-1 text-neutral-600">Оставьте номер — перезвоним в ближайшее время</p>
            <div className="mt-5">
              <LeadForm services={serviceNames} defaultService={booking.service} />
            </div>
          </div>
        </div>
      )}

      <AdminTrigger isAdmin={isAdmin} />
    </div>
  );
}
