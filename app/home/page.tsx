import { IconPlus, IconSpeakerphone } from "@tabler/icons-react";
import CategoryBrowser from "@/components/CategoryBrowser";
import MasterCard from "@/components/MasterCard";
import { AppPage, PageHeader, Section } from "@/components/Page";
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
    q: "Мастера увидят мой номер телефона?",
    a: "Только тот мастер, которого вы выбрали. Пока вы сравниваете отклики, общение идёт во встроенном чате — никаких звонков от всех подряд.",
  },
  {
    q: "Нужно ли устанавливать приложение?",
    a: "Нет, Komekshi работает прямо в браузере — на телефоне и на компьютере.",
  },
];

const STEPS = [
  ["Опишите задачу", "Мастера вашего города предложат цену. Или выберите мастера сами — по отзывам, фото работ и ценам."],
  ["Обсудите в чате", "Уточните детали и сроки во встроенном чате — ваш номер пока никому не виден."],
  ["Выберите и договоритесь", "Номер получит только выбранный мастер. Оплата напрямую — без посредников и комиссий."],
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
  const inCity = city ? ` в городе ${city.name}` : "";

  return (
    <AppPage>
      <PageHeader
        eyebrow="Мастера рядом с вами"
        title="Какая услуга нужна?"
        description="Найдите проверенного специалиста и договоритесь напрямую — без комиссии платформы."
      />

      <Section first>
        <CategoryBrowser counts={counts} />
        <p className="mt-4 text-xs text-ink-500">
          Цены «от» — ориентир по рынку{city ? `, число мастеров — в городе ${city.name}` : ""}. Нажмите на категорию,
          чтобы увидеть мастеров.
        </p>

        <Card className="mt-6 flex flex-col items-start gap-5 border-brand-100 bg-brand-50/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <IconSpeakerphone size={24} stroke={1.75} />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-ink-900">Не хотите выбирать сами?</p>
              <p className="mt-1 max-w-md text-sm text-ink-600">
                Опишите задачу — мастера{inCity} предложат свою цену. Номер увидит только тот, кого вы выберете.
              </p>
            </div>
          </div>
          <LinkButton href="/tasks/new" size="sm" className="shrink-0">
            Описать задачу
          </LinkButton>
        </Card>
      </Section>

      {topMasters.length > 0 && (
        <Section
          title={`Лучшие мастера${inCity}`}
          description="По оценкам клиентов, которые уже воспользовались услугами."
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topMasters.map((m) => (
              <MasterCard key={m.userId} master={m} showCategory />
            ))}
          </div>
        </Section>
      )}

      {user && (
        <Section>
          <Card className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="font-display text-xl font-bold text-ink-900">
                {masterProfile ? "Ваш кабинет мастера" : "Оказываете услуги сами?"}
              </p>
              <p className="mt-1 max-w-md text-sm text-ink-500">
                {masterProfile
                  ? "Смотрите входящие заявки и управляйте своим профилем."
                  : "Заполните анкету и начните получать заявки от клиентов рядом с вами — бесплатно, без комиссии."}
              </p>
            </div>
            {masterProfile ? (
              <LinkButton href="/master/dashboard" variant="ghost" size="sm" className="shrink-0">
                Открыть кабинет
              </LinkButton>
            ) : (
              <LinkButton href="/master/onboarding" size="sm" className="shrink-0">
                Начать принимать заказы
              </LinkButton>
            )}
          </Card>
        </Section>
      )}

      <Section title="Как это работает">
        <div className="grid gap-4 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <Card key={title} className="p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand-700">
                {i + 1}
              </span>
              <p className="mt-4 font-semibold text-ink-900">{title}</p>
              <p className="mt-1 text-sm text-ink-500">{text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="rounded-2xl bg-brand-900 p-6 sm:p-8">
          <p className="font-display text-xl font-bold text-white">Без комиссии за оплату</p>
          <p className="mt-1 max-w-2xl text-brand-100">
            Мы не проводим платежи через платформу — клиент и мастер рассчитываются напрямую. Наша задача — свести вас
            и показать репутацию мастера по прошлым заказам.
          </p>
        </div>
      </Section>

      <Section title="Частые вопросы">
        <div className="divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white">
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
      </Section>

      <footer className="mt-16 border-t border-ink-100 pt-8 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} Komekshi
      </footer>
    </AppPage>
  );
}
