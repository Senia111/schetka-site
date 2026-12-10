"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { telHref } from "@/lib/format";
import type { AdminData, Lead, Photo, Review, Service, SiteSettings } from "@/lib/types";
import { Logo } from "../Logo";
import { Area, Card, FeatureList, ImageField, StringList, Text, inputCls } from "./fields";

type Tab = "settings" | "services" | "photos" | "reviews" | "leads" | "security";
type ListSetter<T> = Dispatch<SetStateAction<T[]>>;

export function AdminPanel({ initial }: { initial: AdminData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("settings");
  const [settings, setSettings] = useState<SiteSettings>(initial.settings);
  const [services, setServices] = useState<Service[]>(initial.services);
  const [photos, setPhotos] = useState<Photo[]>(initial.photos);
  const [reviews, setReviews] = useState<Review[]>(initial.reviews);
  const [leads, setLeads] = useState<Lead[]>(initial.leads);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pwd, setPwd] = useState({ current: "", next: "", repeat: "" });

  const flash = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  async function api(url: string, method: string, body?: unknown) {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "Ошибка запроса");
    return data;
  }

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  async function saveSettings() {
    setBusy(true);
    try {
      const data = await api("/api/admin/settings", "PUT", { settings });
      setSettings(data.settings as SiteSettings);
      flash("ok", "Изменения сохранены");
      router.refresh();
    } catch (e) {
      flash("err", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveItem<T extends { id: number }>(url: string, item: T, setter: ListSetter<T>) {
    setBusyId(item.id);
    try {
      const data = await api(url, "POST", item);
      setter((list) => list.map((x) => (x.id === item.id ? (data.item as T) : x)));
      flash("ok", "Сохранено");
      router.refresh();
    } catch (e) {
      flash("err", (e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem<T extends { id: number }>(url: string, id: number, setter: ListSetter<T>) {
    if (!window.confirm("Удалить безвозвратно?")) return;
    try {
      await api(`${url}?id=${id}`, "DELETE");
      setter((list) => list.filter((x) => x.id !== id));
      flash("ok", "Удалено");
      router.refresh();
    } catch (e) {
      flash("err", (e as Error).message);
    }
  }

  async function toggleLead(lead: Lead) {
    const status = lead.status === "new" ? "done" : "new";
    try {
      await api("/api/admin/leads", "PATCH", { id: lead.id, status });
      setLeads((list) => list.map((x) => (x.id === lead.id ? { ...x, status } : x)));
    } catch (e) {
      flash("err", (e as Error).message);
    }
  }

  async function removeLead(id: number) {
    if (!window.confirm("Удалить заявку?")) return;
    try {
      await api(`/api/admin/leads?id=${id}`, "DELETE");
      setLeads((list) => list.filter((x) => x.id !== id));
    } catch (e) {
      flash("err", (e as Error).message);
    }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    if (pwd.next !== pwd.repeat) {
      flash("err", "Новый пароль и подтверждение не совпадают");
      return;
    }
    setBusy(true);
    try {
      await api("/api/admin/password", "POST", { current: pwd.current, next: pwd.next });
      setPwd({ current: "", next: "", repeat: "" });
      flash("ok", "Пароль изменён");
    } catch (err) {
      flash("err", (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const byOrder = <T extends { sortOrder: number; id: number }>(list: T[]) =>
    [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  const nextOrder = (list: { sortOrder: number }[]) => list.reduce((m, x) => Math.max(m, x.sortOrder), 0) + 1;

  const patchService = (id: number, patch: Partial<Service>) =>
    setServices((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const patchPhoto = (id: number, patch: Partial<Photo>) =>
    setPhotos((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const patchReview = (id: number, patch: Partial<Review>) =>
    setReviews((list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const newLeads = leads.filter((l) => l.status === "new").length;
  const tabs: { id: Tab; label: string }[] = [
    { id: "settings", label: "Тексты и контакты" },
    { id: "services", label: `Услуги (${services.length})` },
    { id: "photos", label: `Фотографии (${photos.length})` },
    { id: "reviews", label: `Отзывы (${reviews.length})` },
    { id: "leads", label: `Заявки (${newLeads})` },
    { id: "security", label: "Пароль" },
  ];

  const itemButtons = (onSave: () => void, onDelete: () => void, id: number) => (
    <div className="flex flex-wrap gap-2 pt-1">
      <button
        type="button"
        onClick={onSave}
        disabled={busyId === id}
        className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 font-display text-sm font-bold text-white disabled:opacity-60"
      >
        {busyId === id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Сохранить
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-neutral-300 px-4 py-2 text-sm font-bold hover:border-brand hover:text-brand"
      >
        <Trash2 className="h-4 w-4" /> Удалить
      </button>
    </div>
  );

  const checkbox = (checked: boolean, onChange: (v: boolean) => void, label: string) => (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-red-600" />
      {label}
    </label>
  );

  const orderInput = (value: number, onChange: (v: number) => void) => (
    <label className="block w-32">
      <span className="mb-1 block text-sm font-bold">Порядок</span>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className={inputCls} />
    </label>
  );

  return (
    <div className="min-h-screen bg-neutral-100 pb-20">
      <header className="sticky top-0 z-20 border-b-3 border-ink bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Logo variant="mark" className="h-10 w-auto" />
            <div>
              <h1 className="font-display text-lg font-extrabold uppercase">Админ-панель</h1>
              <p className="text-xs text-neutral-500">Редактирование сайта «{settings.brand}»</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink px-3 py-2 text-sm font-bold hover:bg-sun"
            >
              <ExternalLink className="h-4 w-4" /> Открыть сайт
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-neutral-300 px-3 py-2 text-sm font-bold hover:border-brand hover:text-brand"
            >
              <LogOut className="h-4 w-4" /> Выйти
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                tab === item.id ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === "settings" && (
          <div className="space-y-5">
            <div className="rounded-2xl border-2 border-ink bg-sun p-4 text-sm">
              <b>Подсказка:</b> заполните нужные поля и нажмите «Сохранить изменения». Фотографии можно загружать с компьютера или
              телефона. Чтобы вернуться в панель с сайта: <b>Ctrl+Shift+E</b> или три быстрых клика по логотипу в подвале.
            </div>

            <Card title="Логотип">
              <ImageField
                label="Основной логотип"
                value={settings.logo}
                onChange={(v) => set("logo", v)}
                hint="Оставьте пустым, чтобы использовать встроенный логотип «Щётка». Можно загрузить свой файл (PNG, JPG, SVG)."
              />
              <ImageField
                label="Знак для шапки и подвала"
                value={settings.logoMark}
                onChange={(v) => set("logoMark", v)}
                hint="Необязательно. Если пусто — берётся основной логотип или встроенный знак-щётка."
              />
            </Card>

            <Card title="Контакты">
              <div className="grid gap-4 sm:grid-cols-2">
                <Text label="Название" value={settings.brand} onChange={(v) => set("brand", v)} />
                <Text label="Слоган" value={settings.tagline} onChange={(v) => set("tagline", v)} />
                <Text label="Телефон (для ссылки)" value={settings.phone} onChange={(v) => set("phone", v)} hint="Например: 89114482494" />
                <Text
                  label="Телефон (как показывать)"
                  value={settings.phoneDisplay}
                  onChange={(v) => set("phoneDisplay", v)}
                  hint="Например: +7 (911) 448-24-94"
                />
                <Text label="Ссылка на группу ВК" value={settings.vk} onChange={(v) => set("vk", v)} />
                <Text
                  label="Ссылка на MAX"
                  value={settings.max}
                  onChange={(v) => set("max", v)}
                  hint="В MAX: Профиль → «Пригласить друзей» → скопировать ссылку вида https://max.ru/u/…"
                />
                <Text label="Telegram (необязательно)" value={settings.telegram} onChange={(v) => set("telegram", v)} />
                <Text label="WhatsApp (необязательно)" value={settings.whatsapp} onChange={(v) => set("whatsapp", v)} />
                <Text label="Город / район выезда" value={settings.city} onChange={(v) => set("city", v)} />
                <Text label="Часы работы" value={settings.workHours} onChange={(v) => set("workHours", v)} />
                <Text label="Email (необязательно)" value={settings.email} onChange={(v) => set("email", v)} />
              </div>
            </Card>

            <Card title="Главный экран">
              <Text label="Плашка над заголовком" value={settings.heroBadge} onChange={(v) => set("heroBadge", v)} />
              <Text label="Заголовок" value={settings.heroTitle} onChange={(v) => set("heroTitle", v)} />
              <Area label="Подзаголовок" value={settings.heroSubtitle} onChange={(v) => set("heroSubtitle", v)} rows={3} />
              <ImageField label="Фотография" value={settings.heroImage} onChange={(v) => set("heroImage", v)} />
              <div>
                <span className="mb-1 block text-sm font-bold">Пункты с галочками</span>
                <StringList value={settings.heroBullets} onChange={(v) => set("heroBullets", v)} />
              </div>
            </Card>

            <Card title="О компании">
              <Text label="Заголовок" value={settings.aboutTitle} onChange={(v) => set("aboutTitle", v)} />
              <Area label="Текст" value={settings.aboutText} onChange={(v) => set("aboutText", v)} rows={6} />
            </Card>

            <Card title="Преимущества">
              <Text label="Заголовок блока" value={settings.featuresTitle} onChange={(v) => set("featuresTitle", v)} />
              <FeatureList value={settings.features} onChange={(v) => set("features", v)} />
            </Card>

            <Card title="Этапы работы">
              <Text label="Заголовок блока" value={settings.stepsTitle} onChange={(v) => set("stepsTitle", v)} />
              <FeatureList value={settings.steps} onChange={(v) => set("steps", v)} firstLabel="Название этапа" />
            </Card>

            <Card title="Услуги — заголовки и примечание">
              <Text label="Заголовок блока" value={settings.servicesTitle} onChange={(v) => set("servicesTitle", v)} />
              <Area label="Подзаголовок" value={settings.servicesSubtitle} onChange={(v) => set("servicesSubtitle", v)} rows={2} />
              <Area label="Примечание к ценам" value={settings.priceNote} onChange={(v) => set("priceNote", v)} rows={2} />
            </Card>

            <Card title="Галерея «До и после»">
              <Text label="Заголовок блока" value={settings.galleryTitle} onChange={(v) => set("galleryTitle", v)} />
              <Area label="Подзаголовок" value={settings.gallerySubtitle} onChange={(v) => set("gallerySubtitle", v)} rows={2} />
            </Card>

            <Card title="Отзывы">
              <Text label="Заголовок блока" value={settings.reviewsTitle} onChange={(v) => set("reviewsTitle", v)} />
              <p className="text-sm text-neutral-500">Сами отзывы добавляются во вкладке «Отзывы».</p>
            </Card>

            <Card title="Частые вопросы">
              <Text label="Заголовок блока" value={settings.faqTitle} onChange={(v) => set("faqTitle", v)} />
              <FeatureList
                value={settings.faq.map((item) => ({ title: item.q, text: item.a }))}
                onChange={(v) => set("faq", v.map((item) => ({ q: item.title, a: item.text })))}
                firstLabel="Вопрос"
                secondLabel="Ответ"
              />
            </Card>

            <Card title="Блок контактов">
              <Text label="Заголовок" value={settings.contactTitle} onChange={(v) => set("contactTitle", v)} />
              <Area label="Подзаголовок" value={settings.contactSubtitle} onChange={(v) => set("contactSubtitle", v)} rows={2} />
            </Card>

            <Card title="Подвал">
              <Area label="Текст в подвале" value={settings.footerText} onChange={(v) => set("footerText", v)} rows={2} />
              <Text label="Юридическая информация (ИП, ОГРНИП и т.п.)" value={settings.legal} onChange={(v) => set("legal", v)} />
            </Card>

            <div className="sticky bottom-4 flex justify-end">
              <button
                onClick={saveSettings}
                disabled={busy}
                className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-brand px-6 py-3.5 font-display font-bold text-white disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                Сохранить изменения
              </button>
            </div>
          </div>
        )}

        {tab === "services" && (
          <div className="space-y-5">
            <button
              onClick={() =>
                setServices((list) => [
                  ...list,
                  {
                    id: -Date.now(),
                    title: "Новая услуга",
                    description: "",
                    price: "",
                    unit: "",
                    image: "",
                    badge: "",
                    sortOrder: nextOrder(list),
                    active: true,
                  },
                ])
              }
              className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-sun px-5 py-3 font-display font-bold"
            >
              <Plus className="h-5 w-5" /> Добавить услугу
            </button>
            {byOrder(services).map((service) => (
              <Card key={service.id} title={service.title || "Услуга"}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Text label="Название" value={service.title} onChange={(v) => patchService(service.id, { title: v })} />
                  <Text label="Плашка (например: Популярно)" value={service.badge} onChange={(v) => patchService(service.id, { badge: v })} />
                  <Text label="Цена" value={service.price} onChange={(v) => patchService(service.id, { price: v })} placeholder="от 2 500 ₽" />
                  <Text label="Единица" value={service.unit} onChange={(v) => patchService(service.id, { unit: v })} placeholder="за диван" />
                </div>
                <Area label="Описание" value={service.description} onChange={(v) => patchService(service.id, { description: v })} rows={3} />
                <ImageField label="Фотография" value={service.image} onChange={(v) => patchService(service.id, { image: v })} />
                <div className="flex flex-wrap items-end gap-6">
                  {orderInput(service.sortOrder, (v) => patchService(service.id, { sortOrder: v }))}
                  {checkbox(service.active, (v) => patchService(service.id, { active: v }), "Показывать на сайте")}
                </div>
                {itemButtons(
                  () => void saveItem("/api/admin/services", service, setServices),
                  () => void removeItem("/api/admin/services", service.id, setServices),
                  service.id,
                )}
              </Card>
            ))}
          </div>
        )}

        {tab === "photos" && (
          <div className="space-y-5">
            <div className="rounded-2xl border-2 border-ink bg-sun p-4 text-sm">
              Если загрузить фото «до» и «после», на сайте появится ползунок сравнения. Если заполнить только «после» — обычная фотография.
            </div>
            <button
              onClick={() =>
                setPhotos((list) => [
                  ...list,
                  { id: -Date.now(), image: "", beforeImage: "", caption: "", category: "", sortOrder: nextOrder(list), active: true },
                ])
              }
              className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-sun px-5 py-3 font-display font-bold"
            >
              <Plus className="h-5 w-5" /> Добавить фотографию
            </button>
            {byOrder(photos).map((photo) => (
              <Card key={photo.id} title={photo.caption || "Фотография"}>
                <ImageField label="Фото «после» (или обычное фото)" value={photo.image} onChange={(v) => patchPhoto(photo.id, { image: v })} />
                <ImageField label="Фото «до» (необязательно)" value={photo.beforeImage} onChange={(v) => patchPhoto(photo.id, { beforeImage: v })} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Text label="Подпись" value={photo.caption} onChange={(v) => patchPhoto(photo.id, { caption: v })} />
                  <Text label="Категория (Диван, Кресло…)" value={photo.category} onChange={(v) => patchPhoto(photo.id, { category: v })} />
                </div>
                <div className="flex flex-wrap items-end gap-6">
                  {orderInput(photo.sortOrder, (v) => patchPhoto(photo.id, { sortOrder: v }))}
                  {checkbox(photo.active, (v) => patchPhoto(photo.id, { active: v }), "Показывать на сайте")}
                </div>
                {itemButtons(
                  () => void saveItem("/api/admin/photos", photo, setPhotos),
                  () => void removeItem("/api/admin/photos", photo.id, setPhotos),
                  photo.id,
                )}
              </Card>
            ))}
          </div>
        )}

        {tab === "reviews" && (
          <div className="space-y-5">
            <button
              onClick={() =>
                setReviews((list) => [
                  ...list,
                  { id: -Date.now(), author: "", text: "", rating: 5, date: "", sortOrder: nextOrder(list), active: true },
                ])
              }
              className="btn-brutal inline-flex items-center gap-2 rounded-2xl bg-sun px-5 py-3 font-display font-bold"
            >
              <Plus className="h-5 w-5" /> Добавить отзыв
            </button>
            {byOrder(reviews).map((review) => (
              <Card key={review.id} title={review.author || "Отзыв"}>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Text label="Имя" value={review.author} onChange={(v) => patchReview(review.id, { author: v })} />
                  <Text label="Дата (необязательно)" value={review.date} onChange={(v) => patchReview(review.id, { date: v })} placeholder="Март 2026" />
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold">Оценка</span>
                    <select
                      value={review.rating}
                      onChange={(e) => patchReview(review.id, { rating: Number(e.target.value) })}
                      className={inputCls}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} ★
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <Area label="Текст отзыва" value={review.text} onChange={(v) => patchReview(review.id, { text: v })} rows={3} />
                <div className="flex flex-wrap items-end gap-6">
                  {orderInput(review.sortOrder, (v) => patchReview(review.id, { sortOrder: v }))}
                  {checkbox(review.active, (v) => patchReview(review.id, { active: v }), "Показывать на сайте")}
                </div>
                {itemButtons(
                  () => void saveItem("/api/admin/reviews", review, setReviews),
                  () => void removeItem("/api/admin/reviews", review.id, setReviews),
                  review.id,
                )}
              </Card>
            ))}
          </div>
        )}

        {tab === "leads" && (
          <div className="space-y-3">
            {leads.length === 0 && <p className="text-neutral-500">Заявок пока нет. Они появятся здесь, когда клиенты отправят форму на сайте.</p>}
            {leads.map((lead) => (
              <div
                key={lead.id}
                className={`rounded-2xl border-2 p-4 ${
                  lead.status === "new" ? "border-brand bg-red-50/50" : "border-neutral-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                          lead.status === "new" ? "bg-brand text-white" : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {lead.status === "new" ? "Новая" : "Обработана"}
                      </span>
                      <a href={telHref(lead.phone)} className="font-display text-lg font-extrabold hover:text-brand">
                        {lead.phone}
                      </a>
                      {lead.name && <span className="font-semibold">{lead.name}</span>}
                    </div>
                    {lead.service && (
                      <p className="mt-1 text-sm">
                        <span className="text-neutral-500">Услуга:</span> {lead.service}
                      </p>
                    )}
                    {lead.comment && <p className="mt-1 whitespace-pre-line text-sm text-neutral-700">{lead.comment}</p>}
                    <p className="mt-1 text-xs text-neutral-400">{new Date(lead.createdAt).toLocaleString("ru-RU")}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => void toggleLead(lead)}
                      className="rounded-xl border-2 border-ink px-3 py-1.5 text-sm font-bold hover:bg-sun"
                    >
                      {lead.status === "new" ? "Отметить обработанной" : "Вернуть в новые"}
                    </button>
                    <button
                      onClick={() => void removeLead(lead.id)}
                      aria-label="Удалить заявку"
                      className="rounded-xl border-2 border-neutral-300 px-3 text-neutral-500 hover:border-brand hover:text-brand"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "security" && (
          <div className="max-w-xl space-y-5">
            <Card title="Смена пароля">
              <form onSubmit={changePassword} className="space-y-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">Текущий пароль</span>
                  <input
                    type="password"
                    value={pwd.current}
                    onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
                    className={inputCls}
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">Новый пароль (минимум 6 символов)</span>
                  <input
                    type="password"
                    value={pwd.next}
                    onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
                    className={inputCls}
                    required
                    minLength={6}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">Повторите новый пароль</span>
                  <input
                    type="password"
                    value={pwd.repeat}
                    onChange={(e) => setPwd((p) => ({ ...p, repeat: e.target.value }))}
                    className={inputCls}
                    required
                    minLength={6}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-brutal inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-display font-bold text-white disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Изменить пароль
                </button>
              </form>
            </Card>
            <Card title="Как открывать панель">
              <p className="text-sm leading-relaxed text-neutral-700">
                На сайте нет видимой кнопки редактирования — обычные посетители её не увидят. Чтобы открыть панель:
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
                <li>нажмите <b>Ctrl+Shift+E</b> (на Mac — Cmd+Shift+E) на клавиатуре;</li>
                <li>или трижды быстро кликните по логотипу в подвале сайта;</li>
                <li>или откройте адрес <b>/admin</b> и введите пароль.</li>
              </ul>
            </Card>
          </div>
        )}
      </main>

      {notice && (
        <div
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl border-3 border-ink px-5 py-3 font-display text-sm font-bold shadow-[4px_4px_0_#111] ${
            notice.type === "ok" ? "bg-sun text-ink" : "bg-brand text-white"
          }`}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
