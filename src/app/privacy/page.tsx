import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Политика обработки персональных данных — Щётка",
  description: "Порядок обработки и защиты персональных данных посетителей сайта выездной химчистки мебели «Щётка».",
};

export default async function PrivacyPage() {
  const { settings: s } = await getSiteData();
  const h2 = "mt-8 font-display text-xl font-extrabold uppercase";
  const p = "mt-2 leading-relaxed text-neutral-800";

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b-3 border-ink bg-white">
        <div className="mx-auto flex h-20 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Logo variant="mark" className="h-12 w-auto" />
            <span className="font-display text-xl font-extrabold uppercase">{s.brand}</span>
          </Link>
          <Link href="/" className="rounded-xl border-2 border-ink px-4 py-2 font-bold hover:bg-sun">
            ← На главную
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold uppercase sm:text-4xl">
          Политика обработки персональных данных
        </h1>

        <h2 className={h2}>1. Общие положения</h2>
        <p className={p}>
          Настоящая Политика определяет порядок обработки и защиты персональных данных посетителей сайта «{s.brand}» (далее —
          Сайт) в соответствии с Федеральным законом Российской Федерации № 152-ФЗ «О персональных данных».
        </p>

        <h2 className={h2}>2. Оператор персональных данных</h2>
        {s.legal ? (
          <p className={p}>{s.legal}</p>
        ) : (
          <p className="mt-2 rounded-xl border-2 border-ink bg-sun p-3 text-sm">
            Реквизиты оператора (ИП, ИНН) пока не указаны. Добавьте их в админ-панели: «Тексты и контакты → Подвал →
            Юридическая информация».
          </p>
        )}
        <p className={p}>Контактный телефон оператора: {s.phoneDisplay}.</p>

        <h2 className={h2}>3. Какие данные обрабатываются</h2>
        <p className={p}>
          Оператор обрабатывает данные, которые посетитель добровольно указывает в форме заявки: имя, номер телефона,
          выбранную услугу и комментарий. Также могут обрабатываться технические данные (IP-адрес, тип браузера, файлы
          cookie), в том числе системами веб-аналитики.
        </p>

        <h2 className={h2}>4. Цели обработки</h2>
        <p className={p}>
          Данные используются исключительно для связи с клиентом по его заявке, согласования времени выезда мастера,
          оказания услуг химчистки и выполнения требований законодательства.
        </p>

        <h2 className={h2}>5. Правовые основания</h2>
        <p className={p}>
          Обработка осуществляется на основании согласия субъекта персональных данных, а также в целях исполнения договора,
          стороной которого является субъект.
        </p>

        <h2 className={h2}>6. Порядок и сроки обработки</h2>
        <p className={p}>
          Данные хранятся в базе данных Сайта, доступ к ним имеет только оператор. Обработка прекращается при достижении
          целей обработки, по отзыву согласия или по истечении сроков, установленных законодательством.
        </p>

        <h2 className={h2}>7. Передача третьим лицам</h2>
        <p className={p}>
          Оператор не передаёт персональные данные третьим лицам, за исключением случаев, предусмотренных
          законодательством. Обезличенные технические данные могут передаваться сервисам веб-аналитики.
        </p>

        <h2 className={h2}>8. Права субъекта</h2>
        <p className={p}>
          Посетитель вправе запросить сведения об обработке своих данных, потребовать их уточнения, блокирования или
          уничтожения, а также отозвать согласие, обратившись к оператору по телефону {s.phoneDisplay}.
        </p>

        <h2 className={h2}>9. Защита данных</h2>
        <p className={p}>
          Оператор принимает необходимые правовые, организационные и технические меры для защиты данных от неправомерного
          доступа, уничтожения, изменения и распространения.
        </p>

        <h2 className={h2}>10. Изменение Политики</h2>
        <p className={p}>
          Оператор вправе изменять настоящую Политику. Актуальная редакция всегда размещена на этой странице.
        </p>

        <Link href="/" className="btn-brutal mt-10 inline-block rounded-2xl bg-white px-6 py-3 font-display font-bold">
          ← Вернуться на главную
        </Link>
      </main>
    </div>
  );
}
