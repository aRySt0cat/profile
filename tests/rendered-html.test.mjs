import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the complete profile", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="ja">/i);
  assert.match(html, /<title>下垣内 隆太 \| Ryuta Shimogauchi<\/title>/i);
  assert.match(html, /株式会社Elith 取締役CAIO/);
  assert.match(html, /東京大学大学院/);
  assert.match(html, /Activities/);
  assert.match(html, /作ってわかる大規模言語モデルの仕組み/);
  assert.match(html, /Non-Monotonicity and Catastrophic Risk/);
  assert.match(html, /AIエージェントは何に使うべきか/);
  assert.match(html, /LANGUAGE/);
  assert.match(html, />JA</);
  assert.match(html, />EN</);
  assert.match(html, /application\/ld\+json/);
  assert.doesNotMatch(
    html,
    /codex-preview|Your site is taking shape|react-loading-skeleton/i,
  );
  assert.doesNotMatch(
    html,
    /知は、|Always becoming|Layers of understanding|Knowledge in circulation|SCROLL TO EVOLVE|archive-section/,
  );
  const data = await readFile(
    new URL("../src/data/activities.ts", import.meta.url),
    "utf8",
  );
  const activityIds = [...data.matchAll(/id: "([^"]+)"/g)].map(
    (match) => match[1],
  );
  const works = html.match(
    /<section[^>]*id="activities"[\s\S]*?<\/section>/,
  )?.[0];
  assert.ok(works, "Activities has its own section");
  for (const id of activityIds)
    assert.ok(works.includes(`id="${id}"`), `activity entry: ${id}`);
  assert.equal(
    (works.match(/class="work work-/g) ?? []).length,
    activityIds.length,
  );
  for (const label of ["すべて", "書籍", "論文", "登壇"])
    assert.match(works, new RegExp(`aria-pressed="(true|false)"[^>]*>${label}`));

  const schools = html.match(
    /<section[^>]*id="education"[\s\S]*?<\/section>/,
  )?.[0];
  assert.ok(schools, "Education has its own section");
  for (const year of ["2020", "2017", "2012"])
    assert.ok(schools.includes(`data-year="${year}"`), `education ${year}`);

  // Every entry is readable without scripts; motion only hides content once
  // the bootstrap script has marked the document.
  assert.match(html, /classList\.add\("js"\)/);
  assert.doesNotMatch(html, /<html[^>]*class="[^"]*\bjs\b/);
  assert.doesNotMatch(html, /sculpture|open-book/);
});

const preferenceFacts = [
  ["food.avoid", "きのこ類", "Mushrooms"],
  ["food.avoid", "なす", "Eggplant"],
  ["food.avoid", "貝類（ホタテを含む貝全般）", "scallops"],
  ["food.avoid", "噛み切れない白身魚の刺身（タイなど）", "sea bream"],
  ["food.avoid", "火の通った卵黄", "Cooked egg yolk"],
  ["food.avoid", "生の卵白", "Raw egg white"],
  ["food.avoid", "タコ", "Octopus"],
  ["food.avoid.reason", "苦手な理由は味ではなく食感である", "texture, not taste"],
  ["food.like", "マグロの赤身の刺身", "Lean tuna"],
  ["food.like", "薄切りの牛タン", "beef tongue"],
  ["food.like", "薄切りの豚タン（トンタン）", "pork tongue"],
  ["drinks.alcohol", "お酒は一切飲まない", "alcohol at all"],
  ["drinks.alcohol", "飲み物はノンアルコールのみを用意してほしい", "non-alcoholic drinks only"],
  ["environment.prefer", "静かな場所が好き", "quiet places"],
  ["environment.avoid", "混雑した場所が苦手", "crowded places"],
  ["environment.avoid", "騒がしい場所が苦手", "noisy places"],
  ["environment.avoid", "BGMの大きな店は避けてほしい", "loud background music"],
];

test("states every preference in Japanese and English, readable without scripts", async () => {
  const html = await (await render()).text();
  const section = html.match(
    /<section[^>]*id="preferences"[\s\S]*<\/section>/,
  )?.[0];
  assert.ok(section, "Preferences has its own section");
  for (const [, ja, en] of preferenceFacts) {
    assert.ok(section.includes(`<span class="pref-ja" lang="ja">${ja}</span>`), ja);
    assert.ok(section.includes(en), en);
  }
  assert.match(section, /例外：卵かけご飯は食べられる/);
  assert.doesNotMatch(section, /data-year=/, "stays off the year rail");

  const jsonLd = section.match(
    /<script type="application\/ld\+json" id="preferences-jsonld">([\s\S]*?)<\/script>/,
  )?.[1];
  assert.ok(jsonLd, "embeds preferences as JSON-LD");
  const data = JSON.parse(jsonLd);
  assert.equal(data["@id"], "https://aryst0cat.github.io/profile/#person");
  const properties = data.additionalProperty.map((property) => ({
    id: property.propertyID,
    ja: property.value.find((value) => value["@language"] === "ja")["@value"],
    en: property.value.find((value) => value["@language"] === "en")["@value"],
  }));
  for (const [id, ja, en] of preferenceFacts)
    assert.ok(
      properties.some((p) => p.id === id && p.ja === ja && p.en.includes(en)),
      `JSON-LD ${id}: ${ja}`,
    );
});

test("renders a page for each talk with slides", async () => {
  const response = await render("/talks/ml15min-116");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>人生の操作権限をAIに渡してみた \| 下垣内 隆太<\/title>/);
  assert.match(html, /<h1 class="talk-title">人生の操作権限をAIに渡してみた<\/h1>/);
  assert.match(html, /class="talk-stage"/);
  assert.match(html, /href="\/#talk-ml15min-116-2026"/);
  assert.match(html, /machine-learning15minutes\.connpass\.com\/event\/403438/);

  const profile = await (await render()).text();
  assert.match(profile, /href="\/talks\/ml15min-116\/"/);
});

test("keeps activity content data-driven", async () => {
  const [page, languageStore, data, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/lib/language.ts", import.meta.url), "utf8"),
    readFile(new URL("../src/data/activities.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<ActivitySection/);
  assert.match(page, /useLanguage/);
  assert.match(languageStore, /useSyncExternalStore/);
  assert.match(languageStore, /profile-language/);
  assert.match(data, /type: "book"/);
  assert.match(data, /type: "paper"/);
  assert.match(data, /type: "talk"/);
  assert.match(data, /sort_date/);
  assert.match(data, /title_en/);
  assert.match(data, /authors_en/);
  assert.match(data, /display_date_en/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
