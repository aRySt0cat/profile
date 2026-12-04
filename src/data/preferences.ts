/**
 * Dining and venue preferences, written for agents that arrange a meal or
 * meeting on Ryuta's behalf. Each entry states exactly one fact. Japanese is
 * authoritative; English is a translation of the same fact. Both the visible
 * section and its JSON-LD are generated from this file.
 */

export type Fact = {
  ja: string;
  en: string;
  /** A stated exception to this fact, if any. */
  exception?: { ja: string; en: string };
};

export type PreferenceGroup = {
  /** Stable key for machines, also used as the JSON-LD propertyID. */
  id: string;
  ja: string;
  en: string;
  facts: Fact[];
};

export type PreferenceCategory = {
  id: string;
  ja: string;
  en: string;
  groups: PreferenceGroup[];
};

export const preferenceCategories: PreferenceCategory[] = [
  {
    id: "food",
    ja: "食事",
    en: "Food",
    groups: [
      {
        id: "food.avoid",
        ja: "苦手な食べ物（避けてほしいもの）",
        en: "Foods to avoid",
        facts: [
          { ja: "きのこ類", en: "Mushrooms (all kinds)" },
          { ja: "なす", en: "Eggplant" },
          {
            ja: "貝類（ホタテを含む貝全般）",
            en: "Shelled mollusks of every kind, including scallops, clams and oysters",
          },
          {
            ja: "噛み切れない白身魚の刺身（タイなど）",
            en: "White-fish sashimi that is hard to bite through, such as sea bream (tai)",
          },
          {
            ja: "火の通った卵黄",
            en: "Cooked egg yolk",
          },
          {
            ja: "生の卵白",
            en: "Raw egg white",
            exception: {
              ja: "卵かけご飯は食べられる",
              en: "Raw egg over rice (tamago kake gohan) is fine",
            },
          },
          { ja: "タコ", en: "Octopus" },
        ],
      },
      {
        id: "food.avoid.reason",
        ja: "苦手な理由",
        en: "Reason for the foods to avoid",
        facts: [
          {
            ja: "苦手な理由は味ではなく食感である",
            en: "The reason is texture, not taste",
          },
          {
            ja: "噛み切れない食感のものが苦手である",
            en: "Foods that cannot be bitten through cleanly are the problem",
          },
        ],
      },
      {
        id: "food.like",
        ja: "好きな食べ物",
        en: "Favorite foods",
        facts: [
          { ja: "マグロの赤身の刺身", en: "Lean tuna (akami) sashimi" },
          { ja: "薄切りの牛タン", en: "Thinly sliced beef tongue" },
          { ja: "薄切りの豚タン（トンタン）", en: "Thinly sliced pork tongue" },
        ],
      },
    ],
  },
  {
    id: "drinks",
    ja: "飲み物",
    en: "Drinks",
    groups: [
      {
        id: "drinks.alcohol",
        ja: "お酒",
        en: "Alcohol",
        facts: [
          {
            ja: "お酒は一切飲まない",
            en: "Does not drink alcohol at all",
          },
          {
            ja: "飲み物はノンアルコールのみを用意してほしい",
            en: "Serve non-alcoholic drinks only",
          },
        ],
      },
    ],
  },
  {
    id: "environment",
    ja: "環境",
    en: "Environment",
    groups: [
      {
        id: "environment.prefer",
        ja: "好きな環境",
        en: "Preferred settings",
        facts: [{ ja: "静かな場所が好き", en: "Prefers quiet places" }],
      },
      {
        id: "environment.avoid",
        ja: "苦手な環境（避けてほしいもの）",
        en: "Settings to avoid",
        facts: [
          { ja: "混雑した場所が苦手", en: "Dislikes crowded places" },
          { ja: "騒がしい場所が苦手", en: "Dislikes noisy places" },
          {
            ja: "音楽が生理的に苦手である",
            en: "Has a physical aversion to music",
          },
          {
            ja: "BGMの大きな店は避けてほしい",
            en: "Avoid venues that play loud background music",
          },
        ],
      },
    ],
  },
];

const tagged = (ja: string, en: string) => [
  { "@language": "ja", "@value": ja },
  { "@language": "en", "@value": en },
];

/** The same facts as schema.org PropertyValues on the profile's Person. */
export const preferencesJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://aryst0cat.github.io/profile/#person",
  name: "下垣内 隆太",
  alternateName: "Ryuta Shimogauchi",
  description: tagged(
    "会食・会合の店選び、コース調整、席のセッティングのための好みと苦手なもの。日本語の記述を正とする。",
    "Preferences and dislikes for choosing a venue, adjusting a course menu and arranging a meal or meeting. The Japanese text is authoritative.",
  ),
  additionalProperty: preferenceCategories.flatMap((category) =>
    category.groups.flatMap((group) =>
      group.facts.map((fact) => ({
        "@type": "PropertyValue",
        propertyID: group.id,
        name: tagged(group.ja, group.en),
        value: tagged(fact.ja, fact.en),
        ...(fact.exception && {
          description: tagged(
            `例外：${fact.exception.ja}`,
            `Exception: ${fact.exception.en}`,
          ),
        }),
      })),
    ),
  ),
};
