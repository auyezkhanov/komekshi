import { IconPlus } from "@tabler/icons-react";
import AppHeader from "@/components/AppHeader";
import CategoryBrowser from "@/components/CategoryBrowser";
import MasterCard from "@/components/MasterCard";
import { Card, LinkButton } from "@/components/ui";
import { getCurrentUser, getViewerCity } from "@/lib/session";
import { countMastersByCategory, getMasterProfile, listTopMasters } from "@/lib/masters";
import { getCityById } from "@/lib/cities";

const FAQ = [
  {
    q: "Komekshi берёт комиссию?",
    a: "Нет, оставить заявку и откликнуться на неё бесплатно. Мы не проводим оплату через платформу — вы рассчитываетесь с мастером напрямую.",
  },
  {
    q: "Как выбрать хорошего мастера?",
    a: "У каждого мастера есть анкета с фото работ, отзывами и рейтингом от предыдущих клиентов — смотрите на них перед тем, как договориться о работе.",
  },
  {
    q: "Что если работа выполнена плохо?",
    a: "Ответственность за качество несёт сам мастер как самозанятый специалист. Отзыв, который вы оставите, виден всем будущим клиентам — это и есть его репутация.",
  },
  {
    q: "Нужно ли устанавливать приложение?",
    a: "Нет, Komekshi работает прямо в браузере — на телефоне и на компьютере.",
  },
];

const STEPS = [
  ["Выберите мастера", "Откройте категорию и сравните мастеров своего города по отзывам, фото работ и ценам."],
  ["Отправьте заявку", "Коротко опишите задачу — мастер увидит её в своём кабинете и примет заказ."],
  ["Договоритесь напрямую", "Мастер позвонит вам, чтобы обсудить детали и оплату — без посредников и комиссий."],
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const cityId = await getViewerCity();
  const city = cityId ? getCityById(cityId) : undefined;
  const [masterProfile, counts, topMasters] = await Promise.all([
    user ? getMasterProfile(user.id) : null,
    countMastersByCategory(city?.id),
    listTopMasters(city?.id),
  ]);
  const showMasterCta = user && !masterProfile;

  return (
    <div className="min-h-screen bg-paper" style={{ minHeight: "100svh" }}>
      <AppHeader />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            Мастера рядом с вами
          </p>
          <h1 className="mt-2 max-w-xl font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Какая услуга нужна?
          </h1>
          <p className="mt-3 max-w-xl text-base text-ink-500">
            Найдите проверенного специалиста и договоритесь напрямую — без комиссии платформы.
          </p>

          <div className="mt-8">
            <CategoryBrowser counts={counts} />
            <p className="mt-4 text-xs text-ink-500">
              Цены «от» — ориентир по рынку{city ? `, число мастеров — в городе ${city.name}` : ""}. Нажмите на
              категорию, чтобы увидеть мастеров.
            </p>
          </div>
        </section>

        {topMasters.length > 0 && (
          <section className="mt-16 sm:mt-20">
            <h2 className="font-display text-2xl font-bold text-ink-900">
              Лучшие мастера{city ? ` в городе ${city.name}` : ""}
            </h2>
            <p className="mt-2 text-sm text-ink-500">По оценкам клиентов, которые уже воспользовались услугами.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topMasters.map((m) => (
                <MasterCard key={m.userId} master={m} showCategory />
              ))}
            </div>
          </section>
        )}

        {showMasterCta && (
          <section className="mt-16 sm:mt-20">
            <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="font-display text-xl font-bold text-ink-900">Оказываете услуги сами?</p>
                <p className="mt-1 max-w-md text-sm text-ink-500">
                  Заполните анкету и начните получать заявки от клиентов рядом с вами — бесплатно, без
                  комиссии.
                </p>
              </div>
              <LinkButton href="/master/onboarding" className="shrink-0 px-5 py-3 text-sm">
                Начать принимать заказы
              </LinkButton>
            </Card>
          </section>
        )}

        {masterProfile && (
          <section className="mt-16 sm:mt-20">
            <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="font-display text-xl font-bold text-ink-900">Ваш кабинет мастера</p>
                <p className="mt-1 max-w-md text-sm text-ink-500">Смотрите входящие заявки и управляйте своим профилем.</p>
              </div>
              <LinkButton href="/master/dashboard" variant="ghost" className="shrink-0 px-5 py-3 text-sm">
                Открыть кабинет
              </LinkButton>
            </Card>
          </section>
        )}

        <section className="mt-16 sm:mt-20">
          <h2 className="font-display text-2xl font-bold text-ink-900">Как это работает</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <Card key={title} className="p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand-700">
                  {i + 1}
                </span>
                <p className="mt-3 font-semibold text-ink-900">{title}</p>
                <p className="mt-1 text-sm text-ink-500">{text}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-2xl bg-brand-900 px-6 py-8 text-brand-50 sm:mt-20 sm:px-10 sm:py-10">
          <p className="font-display text-xl font-semibold text-white">Без комиссии за оплату</p>
          <p className="mt-2 max-w-2xl text-brand-100">
            Мы не проводим платежи через платформу — клиент и мастер рассчитываются напрямую. Наша
            задача — свести вас и показать репутацию мастера по прошлым заказам.
          </p>
        </section>

        <section className="mt-16 sm:mt-20">
          <h2 className="font-display text-2xl font-bold text-ink-900">Частые вопросы</h2>
          <div className="mt-6 divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-900 marker:content-none [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="shrink-0 text-ink-500 transition-transform group-open:rotate-45">
                    <IconPlus size={18} stroke={2} />
                  </span>
                </summary>
                <p className="mt-3 text-sm text-ink-500">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-ink-100 py-8 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} Komekshi
      </footer>
    </div>
  );
}
