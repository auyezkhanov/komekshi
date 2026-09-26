// Seeds clearly-labelled showcase masters so an empty catalog can be demoed.
//
//   node scripts/seed-demo.mjs            # (re)create demo profiles
//   node scripts/seed-demo.mjs --remove   # delete all demo data
//
// Reads DATABASE_URL_UNPOOLED (or DATABASE_URL) from the environment.
// Demo accounts use non-phone identifiers ("demo-…") that the login form can
// never produce, so nobody can sign in as a demo master and edit the profile.
// Profiles are flagged is_demo: the UI labels them and refuses bookings.
// Work "photos" are drawn illustrations, not photographs of real work.

import pg from "pg";
import { randomUUID } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Icons from "@tabler/icons-react";
import { chromium } from "playwright";

const DAY = 24 * 60 * 60 * 1000;

const MASTERS = [
  {
    name: "Айгерим Садыкова", category: "cleaning", city: "almaty", from: 8000, to: 25000, since: 210,
    icon: "IconVacuumCleaner", hue: 165,
    bio: "Генеральная и поддерживающая уборка квартир, уборка после ремонта. 7 лет опыта.\nПриезжаю со своей профессиональной химией и инвентарём, работаю аккуратно и в срок.",
    photos: ["Кухня после генеральной уборки", "Санузел: отмыли налёт", "Уборка после ремонта"],
    reviews: [[5, "Квартира сияет, особенно кухня — отмыла даже вытяжку. Буду обращаться ещё."], [5, "Пришла вовремя, всё сделала за 4 часа, без лишних разговоров."], [4, "Хорошо убрали, но пришлось немного подождать начала."]],
  },
  {
    name: "Нуржан Ермеков", category: "plumbing", city: "almaty", from: 9000, to: 30000, since: 340,
    icon: "IconDroplet", hue: 205,
    bio: "Сантехник, 12 лет стажа. Замена смесителей и труб, установка унитазов, бойлеров и стиральных машин, устранение протечек.\nДаю гарантию на работу.",
    photos: ["Новый смеситель на кухне", "Разводка труб в ванной"],
    reviews: [[5, "Быстро нашёл протечку под ванной и заменил шланг, объяснил, что было не так."], [4, "Всё сделал, цена как договаривались."]],
  },
  {
    name: "Дмитрий Ким", category: "electric", city: "almaty", from: 10000, to: 35000, since: 150,
    icon: "IconBolt", hue: 45,
    bio: "Электромонтаж в квартирах и домах: розетки, выключатели, люстры, щитки, замена проводки.\nРаботаю по ПУЭ, после себя всё проверяю тестером.",
    photos: ["Сборка электрощитка", "Подсветка на кухне"],
    reviews: [[5, "Повесил три люстры и перенёс розетку, всё аккуратно и быстро."], [5, "Собрал новый щиток, всё подписал — очень понравился подход."]],
  },
  {
    name: "Бауыржан Оспанов", category: "renovation", city: "almaty", from: 15000, to: 60000, since: 420,
    icon: "IconPaint", hue: 25,
    bio: "Ремонт квартир под ключ и косметический ремонт: штукатурка, шпаклёвка, покраска, обои, ламинат, плитка.\nСоставлю смету бесплатно после осмотра.",
    photos: ["Покраска стен в спальне", "Гостиная после ремонта", "Укладка ламината"],
    reviews: [[5, "Сделали ремонт в детской за неделю, стены идеально ровные."], [4, "Качество хорошее, немного вышли за сроки, но предупредили заранее."], [5, "Честная смета, ничего сверху не добавили."]],
  },
  {
    name: "Сергей Литвинов", category: "furniture", city: "almaty", from: 6000, to: 20000, since: 95,
    icon: "IconSofa", hue: 30,
    bio: "Сборка и разборка мебели: шкафы-купе, кухни, кровати, мебель IKEA. Навес полок и карнизов.",
    photos: ["Сборка шкафа-купе", "Кухонный гарнитур"],
    reviews: [[5, "Собрал огромный шкаф за два часа, всё ровно, двери не скрипят."]],
  },
  {
    name: "Гульнара Абенова", category: "childcare", city: "almaty", from: 6000, to: 12000, since: 260,
    icon: "IconBabyCarriage", hue: 330,
    bio: "Няня с педагогическим образованием, опыт 10 лет. Дети от 1 года: прогулки, развивающие занятия, помощь с уроками.\nЕсть рекомендации.",
    photos: ["Развивающие занятия", "Творческий уголок"],
    reviews: [[5, "Ребёнок в восторге, после каждого дня рассказывает, чем занимались."], [5, "Очень ответственная и спокойная, рекомендую."]],
  },
  {
    name: "Команда «Быстрый переезд»", category: "moving", city: "almaty", from: 10000, to: 45000, since: 380,
    icon: "IconTruck", hue: 215,
    bio: "Квартирные и офисные переезды, грузчики, упаковка и разборка мебели. Свои машины 1,5 и 3 тонны.",
    photos: ["Упаковка мебели", "Погрузка в машину"],
    reviews: [[4, "Перевезли двушку за полдня, ничего не повредили."], [5, "Ребята вежливые, всё аккуратно упаковали."]],
  },
  {
    name: "Арман Жумабаев", category: "appliances", city: "almaty", from: 15000, to: 40000, since: 180,
    icon: "IconAirConditioning", hue: 190,
    bio: "Установка, чистка и заправка кондиционеров, ремонт стиральных машин и холодильников. Выезд в день обращения.",
    photos: ["Монтаж кондиционера", "Чистка внутреннего блока"],
    reviews: [[5, "Почистил кондиционер, запах пропал, дует холоднее."], [4, "Установили сплит-систему аккуратно, трассу спрятали в короб."]],
  },
  {
    name: "Динара Сейтказы", category: "cleaning", city: "almaty", from: 7000, to: 18000, since: 12,
    icon: "IconVacuumCleaner", hue: 150,
    bio: "Поддерживающая уборка квартир, мытьё окон и балконов. Работаю в выходные.",
    photos: [],
    reviews: [],
  },
  {
    name: "Ерлан Тулегенов", category: "plumbing", city: "astana", from: 9000, to: 28000, since: 200,
    icon: "IconDroplet", hue: 200,
    bio: "Сантехнические работы в Астане: установка сантехники, замена стояков, прочистка канализации.",
    photos: ["Установка инсталляции"],
    reviews: [[5, "Заменил стояк в выходной день, всё чисто и без протечек."]],
  },
];

async function drawIllustration(page, { icon, hue }, caption) {
  const svg = renderToStaticMarkup(createElement(Icons[icon], { size: 190, stroke: 1.25, color: "white" }));
  await page.setContent(`
    <div id="art" style="position:relative;width:800px;height:600px;display:flex;flex-direction:column;
      align-items:center;justify-content:center;gap:28px;font-family:'Segoe UI',system-ui,sans-serif;color:#fff;
      background:linear-gradient(135deg,hsl(${hue},42%,56%),hsl(${(hue + 30) % 360},48%,30%));">
      <div style="opacity:.95">${svg}</div>
      <div style="font-size:34px;font-weight:600;opacity:.96;text-align:center;padding:0 48px">${caption}</div>
      <div style="position:absolute;right:22px;bottom:18px;font-size:18px;opacity:.75">Иллюстрация · демо</div>
    </div>`);
  return page.locator("#art").screenshot({ type: "jpeg", quality: 82 });
}

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL_UNPOOLED (or DATABASE_URL)");
const removeOnly = process.argv.includes("--remove");

const client = new pg.Client({ connectionString: url });
await client.connect();
const browser = removeOnly ? null : await chromium.launch();
const page = browser ? await browser.newPage() : null;

try {
  // Render first, so a rendering failure can't leave the DB half-seeded.
  // Sequentially: every drawing reuses one page, so parallel renders would
  // all screenshot whichever content was set last.
  const art = [];
  for (const m of removeOnly ? [] : MASTERS) {
    const images = [];
    for (const caption of m.photos) images.push(await drawIllustration(page, m, caption));
    art.push(images);
  }

  await client.query("begin");
  // Cascades to profiles, bookings, reviews, photos and sessions.
  const removed = await client.query("delete from users where phone like 'demo-%'");
  if (!removeOnly) {
    let clientN = 0;
    for (const [i, m] of MASTERS.entries()) {
      const masterId = randomUUID();
      const since = new Date(Date.now() - m.since * DAY);
      await client.query("insert into users (id, phone, city, created_at) values ($1, $2, $3, $4)", [
        masterId, `demo-m-${String(i + 1).padStart(2, "0")}`, m.city, since,
      ]);
      await client.query(
        `insert into master_profiles (user_id, category_id, name, city, price_from, price_to, bio, is_demo, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, true, $8)`,
        [masterId, m.category, m.name, m.city, m.from, m.to, m.bio, since]
      );
      for (const [j, data] of art[i].entries()) {
        await client.query(
          "insert into master_photos (id, master_id, kind, content_type, data, created_at) values ($1, $2, 'work', 'image/jpeg', $3, $4)",
          [randomUUID(), masterId, data, new Date(since.getTime() + (j + 1) * DAY)]
        );
      }
      let sum = 0;
      for (const [k, [rating, comment]] of m.reviews.entries()) {
        const clientId = randomUUID();
        const bookingId = randomUUID();
        const when = new Date(Date.now() - Math.max(1, Math.round((m.since * (k + 1)) / (m.reviews.length + 1))) * DAY);
        clientN += 1;
        await client.query("insert into users (id, phone, city) values ($1, $2, $3)", [
          clientId, `demo-c-${String(clientN).padStart(3, "0")}`, m.city,
        ]);
        await client.query(
          "insert into bookings (id, client_id, master_id, status, created_at, updated_at) values ($1, $2, $3, 'completed', $4, $4)",
          [bookingId, clientId, masterId, when]
        );
        await client.query(
          "insert into reviews (id, booking_id, master_id, client_id, rating, comment, created_at) values ($1, $2, $3, $4, $5, $6, $7)",
          [randomUUID(), bookingId, masterId, clientId, rating, comment, when]
        );
        sum += rating;
      }
      await client.query("update master_profiles set rating_sum = $1, rating_count = $2 where user_id = $3", [
        sum, m.reviews.length, masterId,
      ]);
    }
  }
  await client.query("commit");
  console.log(`removed ${removed.rowCount} old demo accounts` + (removeOnly ? "" : `; created ${MASTERS.length} demo masters`));
} catch (e) {
  await client.query("rollback").catch(() => {});
  throw e;
} finally {
  await browser?.close();
  await client.end();
}
