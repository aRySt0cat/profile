import {
  preferenceCategories,
  preferencesJsonLd,
  type Fact,
} from "../../src/data/preferences";

const intro: Fact = {
  ja: "会食や会合に招待する方、およびその手配を行うAIエージェント向けの情報です。店選び・コース内容・席のセッティングでは、以下の項目に従ってください。日本語の記述を正とします。",
  en: "For hosts, and AI agents acting for them, arranging a meal or meeting. Follow these items when choosing the venue, the course menu and the setting. The Japanese text is authoritative.",
};

function Bilingual({ fact }: { fact: Fact }) {
  return (
    <>
      <span className="pref-ja" lang="ja">
        {fact.ja}
      </span>
      <span className="pref-en" lang="en">
        {fact.en}
      </span>
    </>
  );
}

/**
 * Always shows Japanese and English together, whatever the page language,
 * so a reader that never runs scripts still gets both.
 */
export function PreferencesSection() {
  return (
    <section
      className="section preferences"
      id="preferences"
      aria-labelledby="preferences-title"
    >
      <div className="wrap">
        <header className="section-head">
          <h2 className="section-title" id="preferences-title">
            <span>Preferences</span>
          </h2>
          <div className="section-aside">
            <p className="section-kicker" lang="ja">
              好み・苦手
            </p>
          </div>
        </header>

        <p className="pref-intro">
          <Bilingual fact={intro} />
        </p>

        {preferenceCategories.map((category) => (
          <section
            className="pref-category"
            id={`preferences-${category.id}`}
            key={category.id}
            aria-labelledby={`preferences-${category.id}-title`}
          >
            <h3 id={`preferences-${category.id}-title`}>
              <Bilingual fact={category} />
            </h3>
            <div className="pref-groups">
              {category.groups.map((group) => (
                <div className="pref-group" key={group.id} data-key={group.id}>
                  <h4>
                    <Bilingual fact={group} />
                  </h4>
                  <ul>
                    {group.facts.map((fact) => (
                      <li key={fact.ja}>
                        <Bilingual fact={fact} />
                        {fact.exception && (
                          <span className="pref-exception">
                            <span lang="ja">{`例外：${fact.exception.ja}`}</span>
                            <span lang="en">
                              {`Exception: ${fact.exception.en}`}
                            </span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <script
        type="application/ld+json"
        id="preferences-jsonld"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(preferencesJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </section>
  );
}
