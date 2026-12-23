import { direction, normalize } from "./language.ts";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  BookOpen,
  Globe,
  ChevronDown,
  Menu,
  X,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  groups,
  isGroup,
  isFamily,
  items,
  groupOf,
  gallery,
  plan,
  sheetPaths,
  arrow,
  dotsOnly,
  guideLine,
  title,
  tip,
  type Group,
} from "./exercises.ts";
import { languages, translation } from "./translations";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/lora/600.css";
import { printScript } from "./scripts";
import {
  enabled as analytics,
  initializeConsent,
  setConsent,
  setLanguage as analyticsLanguage,
  start as startAnalytics,
  storedConsent,
  track,
  watchConsent,
} from "./analytics.ts";
import "./style.css";
const localNames: Record<string, string> = {
  ts: "Xitsonga",
  bn: "বাংলা",
  ja: "日本語",
  pa: "ਪੰਜਾਬੀ",
  mr: "मराठी",
  te: "తెలుగు",
  ko: "한국어",
  gu: "ગુજરાતી",
  kn: "ಕನ್ನಡ",
  bho: "भोजपुरी",
  ml: "മലയാളം",
  or: "ଓଡ଼ିଆ",
  uz: "Oʻzbekcha",
  sd: "سنڌي",
  ne: "नेपाली",
  si: "සිංහල",
  kk: "Қазақша",
  as: "অসমীয়া",
  ug: "ئۇيغۇرچە",
  tg: "Тоҷикӣ",
  mn: "Монгол",
  "zh-Hant": "繁體中文",
  yue: "廣東話",
  bo: "བོད་ཡིག",
  eu: "Euskara",
  cy: "Cymraeg",
  gl: "Galego",
  lb: "Lëtzebuergesch",
  cnr: "Crnogorski",
  gd: "Gàidhlig",
  ht: "Kreyòl ayisyen",
  qu: "Runasimi",
  gn: "Avañe’ẽ",
  ay: "Aymar aru",
  nah: "Nāhuatl",
  ky: "Кыргызча",
  tk: "Türkmençe",
  tt: "Татарча",
  ar: "العربية",
  fa: "فارسی",
  he: "עברית",
  ku: "Kurdî (Kurmancî)",
  ckb: "کوردی (سۆرانی)",
  az: "Azərbaycan dili",
  hy: "Հայերեն",
  ka: "ქართული",
  ur: "اردو",
  ps: "پښتو",
  prs: "دری",
  am: "አማርኛ",
  ti: "ትግርኛ",
  zgh: "ⵜⴰⵎⴰⵣⵉⵖⵜ",
  ha: "Hausa",
  sw: "Kiswahili",
  ff: "Fulfulde",
  wo: "Wolof",
  yo: "Yorùbá",
  ig: "Igbo",
  ak: "Akan (Twi)",
  pcm: "Naijá",
  om: "Afaan Oromoo",
  so: "Soomaali",
  rw: "Ikinyarwanda",
  rn: "Ikirundi",
  lg: "Luganda",
  ln: "Lingála",
  ny: "Chichewa",
  sn: "ChiShona",
  zu: "isiZulu",
  xh: "isiXhosa",
  st: "Sesotho",
  tn: "Setswana",
  nso: "Sepedi",
  mg: "Malagasy",
  bm: "Bamanankan",
  ee: "Eʋegbe",
  mi: "Te reo Māori",
  haw: "ʻŌlelo Hawaiʻi",
  ty: "Reo Tahiti",
  sm: "Gagana Samoa",
  to: "Lea faka-Tonga",
  fj: "Vosa Vakaviti",
  bi: "Bislama",
  tpi: "Tok Pisin",
  ceb: "Cebuano",
  ilo: "Ilokano",
  hil: "Hiligaynon",
  tet: "Tetun",
  jv: "Basa Jawa",
  su: "Basa Sunda",
  zh: "简体中文",
  fil: "Filipino",
  ms: "Bahasa Melayu",
  id: "Bahasa Indonesia",
  my: "မြန်မာဘာသာ",
  lo: "ລາວ",
  km: "ខ្មែរ",
  th: "ไทย",
  hi: "हिन्दी",
  ta: "தமிழ்",
};
const languageName = (code: string) =>
  localNames[code] ??
  new Intl.DisplayNames(code, { type: "language" })
    .of(code)
    ?.replace(/^./, (c) => c.toLocaleUpperCase(code)) ??
  code;
languages.sort((a, b) => languageName(a).localeCompare(languageName(b), "en"));
function replaceLanguage(lang: string) {
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
}
function initialLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested && languages.includes(normalize(requested)))
    return normalize(requested);
  return (
    navigator.languages
      .map(normalize)
      .find((code) => languages.includes(code)) ?? "en"
  );
}
const routes = ["home", "create", "library", "about", "contribute"];
function Logo() {
  return (
    <a className="logo" href="#home">
      <svg
        width="49"
        height="46"
        viewBox="0 0 52 46"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        {[1, -1].map((s) => (
          <path
            key={s}
            transform={"translate(26 0) scale(" + s + " 1)"}
            d="M0 25 C7 -2 29 1 21 18 Q18 24 11 25 C32 38 6 48 0 25 Q1 13 6 4"
          />
        ))}
      </svg>
      Draw Again
    </a>
  );
}
const groupColors: Record<Group, string> = {
  lines: "c2",
  shapes: "c4",
  animals: "c1",
  nature: "c0",
  objects: "c3",
};
// A group card shows its first three beginner sheets, cropped to the drawing.
function GroupTile({ group, title }: { group: Group; title: string }) {
  const lines = items(group, 0)
    .slice(0, 3)
    .flatMap((item, n) => {
      const paths = sheetPaths({ group, item }, 0, 7),
        all = paths.flat();
      const xs = all.map((p) => p[0]),
        ys = all.map((p) => p[1]);
      const [x0, x1, y0, y1] = [
        Math.min(...xs),
        Math.max(...xs),
        Math.min(...ys),
        Math.max(...ys),
      ];
      const k = Math.min(70 / (x1 - x0), 91 / (y1 - y0)),
        dx = 8 + n * 80 + (70 - (x1 - x0) * k) / 2,
        dy = 7 + (91 - (y1 - y0) * k) / 2;
      return paths.map((line) =>
        line.map(([x, y]) => [dx + (x - x0) * k, dy + (y - y0) * k]),
      );
    });
  return (
    <a href={"#library/" + group} className={"tile " + groupColors[group]}>
      <svg viewBox="0 0 246 105" aria-hidden="true">
        {lines.map((line, j) => (
          <polyline
            key={j}
            points={line.join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <span>
        {title}
        <ArrowRight size={21} />
      </span>
    </a>
  );
}
function App() {
  const [requested, setLang] = useState(initialLanguage),
    [current, setCurrent] = useState<Awaited<ReturnType<typeof translation>>>(),
    [failed, setFailed] = useState(false),
    [attempt, retry] = useState(0),
    [hash, route] = useState(location.hash),
    [open, toggle] = useState(false),
    [consent, decide] = useState(storedConsent),
    [asking, ask] = useState(analytics && !storedConsent()),
    [privacy, showPrivacy] = useState(false);
  useEffect(
    () =>
      watchConsent((choice) => {
        decide(choice);
        ask(!choice);
      }),
    [],
  );
  useEffect(() => {
    let active = true;
    setFailed(false);
    translation(requested)
      .then((result) => {
        if (!active) return;
        if (result.lang !== requested) {
          track("translation_failed", { requested_language: requested });
          replaceLanguage(result.lang);
          setLang(result.lang);
        }
        setCurrent(result);
      })
      .catch(() => {
        track("translation_failed", { requested_language: requested });
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [requested, attempt]);
  const [path, id] = hash.slice(1).split("/");
  const page = Math.max(0, routes.indexOf(path)),
    single = page === 2 && (isGroup(id) || isFamily(id)),
    browsing = single && isGroup(id);
  const [level, L] = useState(0),
    [seed, S] = useState("42"),
    [count, C] = useState("10"),
    [letter, P] = useState(false),
    [large, A] = useState(false),
    [bold, B] = useState(false),
    [selected, F] = useState<Group[]>([...groups]),
    [i, I] = useState(0),
    [busy, D] = useState(false),
    [error, E] = useState(false);
  const loaded = current?.lang;
  useEffect(() => {
    if (consent !== "granted" || !loaded) return;
    startAnalytics(loaded);
    analyticsLanguage(loaded);
  }, [consent, loaded]);
  useEffect(() => {
    track("section_view", {
      section: routes[page],
      item: single ? id : undefined,
    });
  }, [page, single ? id : "", consent, Boolean(loaded)]);
  useEffect(() => {
    window.onpopstate = () => setLang(initialLanguage());
    window.onhashchange = () => {
      route(location.hash);
      toggle(false);
      I(0);
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    };
  }, []);
  useEffect(() => {
    if (!current) return;
    const { lang, t } = current;
    document.documentElement.lang = lang;
    document.documentElement.dir = direction(lang);
    const pageTitle =
      page === 0 ? "Draw Again — " + t.intro.split(".")[0] : t.nav[page] + " · Draw Again";
    document.title = pageTitle;
    const canonicalUrl =
      lang === "en" ? "https://drawagain.com/" : "https://drawagain.com/?lang=" + lang;
    const setMeta = (selector: string, content: string) => {
      document.querySelector(selector)?.setAttribute("content", content);
    };
    setMeta('meta[name="description"]', t.intro);
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', t.intro);
    setMeta('meta[property="og:locale"]', lang.replace("-", "_"));
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', t.intro);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", canonicalUrl);
  }, [current, page]);
  if (failed)
    return (
      <main className="wrap" lang="en" dir="ltr">
        <p role="alert">Unable to load translations.</p>
        <button onClick={() => retry((n) => n + 1)}>Retry</button>
      </main>
    );
  if (!current)
    return (
      <main className="wrap" role="status">
        Draw Again…
      </main>
    );
  const { lang, t } = current;
  const loading = lang !== requested;
  const pages = single
    ? isGroup(id)
      ? gallery(id, level)
      : [{ group: groupOf(id), item: id }]
    : plan(selected, Math.min(40, +count || 0), +seed, level);
  const sheet = pages[i],
    kind = sheet?.item;
  async function save() {
    if (!kind || loading || busy) return;
    D(true);
    E(false);
    const details = {
      kind: single ? "single" : "workbook",
      item: single ? sheet.item : undefined,
      groups: single ? undefined : selected.join(","),
      level: ["beginner", "intermediate", "advanced"][level],
      pages: single ? 1 : pages.length,
      paper: letter ? "letter" : "a4",
      large: String(large),
      bold: String(bold),
    };
    try {
      const { workbook } = await import("./pdf.ts");
      const bytes = new Uint8Array(
        await (await fetch("./DejaVuSans.ttf")).arrayBuffer(),
      );
      let binary = "";
      for (let j = 0; j < bytes.length; j += 8192)
        binary += String.fromCharCode(...bytes.slice(j, j + 8192));
      workbook(
        t,
        single ? [sheet] : pages,
        level,
        +seed,
        letter,
        large,
        bold,
        single,
        btoa(binary),
        await printScript(lang, t),
      ).save(
        "Draw-Again-" + lang + "-" + (single ? sheet.item : seed) + ".pdf",
      );
      track("workbook_download", { ...details, site_language: lang });
    } catch (e) {
      console.error(e);
      track("download_failed", details);
      E(true);
    } finally {
      D(false);
    }
  }
  const cards = (list: readonly Group[]) => (
    <div className="tiles">
      {list.map((k) => (
        <GroupTile key={k} group={k} title={t.names[k]} />
      ))}
    </div>
  );
  const choices = (list: readonly Group[], legend: string) => (
    <fieldset>
      <legend>{legend}</legend>
      {list.map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={selected.includes(k)}
            onChange={() => {
              I(0);
              F(
                selected.includes(k)
                  ? selected.filter((v) => v !== k)
                  : [...selected, k],
              );
            }}
          />
          {t.names[k]}
        </label>
      ))}
    </fieldset>
  );
  const langControl = (
    <select
      aria-label={t.language}
      value={requested}
      aria-busy={loading}
      onChange={(e) => {
        const value = e.target.value;
        analyticsLanguage(value);
        track("select_language", { site_language: value });
        replaceLanguage(value);
        setLang(value);
      }}
    >
      {languages.map((l) => (
        <option key={l} dir="auto" lang={l} value={l}>
          {languageName(l)}
        </option>
      ))}
    </select>
  );
  return (
    <>
      <a
        href="#content"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        {t.skip}
      </a>
      <header>
        <div
          className="wrap bar"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) toggle(false);
          }}
        >
          <Logo />
          <nav className={open ? "show" : ""}>
            {routes.map((r, j) => (
              <a
                key={r}
                href={"#" + r}
                aria-current={page === j ? "page" : undefined}
              >
                {t.nav[j]}
              </a>
            ))}
          </nav>
          <div className="language">
            <Globe size={19} />
            {langControl}
            <ChevronDown size={17} />
          </div>
          <button
            className="menu"
            aria-label={t.menu}
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {!page ? (
          <>
            <div className="hero wrap">
              <div>
                <h1>
                  {t.title[0]}
                  <br />
                  {t.title[1]}
                  <br />
                  <em>{t.title[2]}</em>
                </h1>
                <p>{t.intro}</p>
                <label className="languages">
                  <Globe size={22} aria-hidden="true" />
                  <span>
                    {t.available.replace(
                      "{n}",
                      new Intl.NumberFormat(lang).format(languages.length),
                    )}
                  </span>
                  {langControl}
                </label>
                <div className="actions">
                  <a className="primary" href="#create">
                    {t.nav[1]}
                    <ArrowRight size={22} />
                  </a>
                  <a className="secondary" href="#library">
                    <BookOpen size={22} />
                    {t.nav[2]}
                  </a>
                </div>
              </div>
              <img
                src="./hands.png"
                alt={t.hands}
                width={1536}
                height={1024}
                loading="eager"
                decoding="async"
              />
            </div>
            <section>
              <div className="wrap">
                <div className="row">
                  <h2>{t.explore}</h2>
                  <a href="#library">
                    {t.all} <ArrowRight size={20} />
                  </a>
                </div>
                {cards(["lines", "shapes", "animals", "nature"])}
              </div>
            </section>
          </>
        ) : (
          <div className="wrap inner">
            {single && (
              <a href="#library">
                <ChevronLeft />
                {t.close}
              </a>
            )}
            <h1>
              {single ? t.names[id as keyof typeof t.names] : t.nav[page]}
            </h1>
            {page === 2 && !single ? (
              <>
                <p>{t.single}</p>
                {cards(groups)}
              </>
            ) : page < 3 ? (
              <div className="builder">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    save();
                  }}
                >
                  <label>
                    {t.language}
                    {langControl}
                  </label>
                  <label>
                    {t.level}
                    <select
                      value={level}
                      onChange={(e) => {
                        L(+e.target.value);
                        I(0);
                      }}
                    >
                      {t.levels.map((v, j) => (
                        <option value={j} key={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  {!single && (
                    <>
                      {choices(groups, t.categories)}
                      {!selected.length && <p role="alert">{t.choose}</p>}
                      <label>
                        {t.count}
                        <input
                          type="number"
                          min="1"
                          max="40"
                          required
                          value={count}
                          onChange={(e) => {
                            C(e.target.value);
                            I(0);
                          }}
                        />
                      </label>
                    </>
                  )}
                  <label>
                    {t.paper}
                    <select
                      value={+letter}
                      onChange={(e) => P(!!+e.target.value)}
                    >
                      <option value="0">A4</option>
                      <option value="1">US Letter</option>
                    </select>
                  </label>
                  {!browsing && (
                    <label>
                      {t.seed}
                      <input
                        type="number"
                        min="0"
                        max="999999"
                        required
                        value={seed}
                        onChange={(e) => S(e.target.value)}
                      />
                    </label>
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={large}
                      onChange={() => A(!large)}
                    />
                    {t.large}
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={bold}
                      onChange={() => B(!bold)}
                    />
                    {t.bold}
                  </label>
                  <button
                    className="primary"
                    disabled={!kind || busy || loading}
                  >
                    <Download />
                    {busy ? t.working : t.download}
                  </button>
                  {error && <p role="alert">{t.error}</p>}
                </form>
                {kind && (
                  <section className="preview">
                    <div className="row">
                      <strong>{t.preview}</strong>
                      {pages.length > 1 && (
                        <div className="pager">
                          <button
                            aria-label={t.prev}
                            disabled={!i}
                            onClick={() => I(i - 1)}
                          >
                            <ChevronLeft />
                          </button>
                          {i + 1} / {pages.length}
                          <button
                            aria-label={t.next}
                            disabled={i === pages.length - 1}
                            onClick={() => I(i + 1)}
                          >
                            <ChevronRight />
                          </button>
                        </div>
                      )}
                    </div>
                    <article aria-live="polite">
                      <h2>{title(t, sheet)}</h2>
                      <p style={{ fontSize: large ? "1.25em" : "1em" }}>
                        {tip(t, sheet, single)}
                      </p>
                      <svg
                        role="img"
                        aria-label={title(t, sheet)}
                        viewBox="0 0 100 120"
                      >
                        {sheetPaths(sheet, level, +seed + i).map((line, j) => (
                          <g key={j}>
                            {guideLine(sheet, level) && (
                              <polyline
                                points={line.join(" ")}
                                fill="none"
                                stroke="#bbb"
                                strokeWidth={0.25}
                              />
                            )}
                            {!dotsOnly(sheet) && (
                              <>
                                <polyline
                                  points={line.join(" ")}
                                  fill="none"
                                  stroke="#333"
                                  strokeWidth={bold ? 0.85 : 0.45}
                                  strokeDasharray="1.8 1.8"
                                  strokeLinecap="round"
                                />
                                <polygon
                                  points={arrow(line, bold ? 3 : 2.4).join(" ")}
                                />
                              </>
                            )}
                            {(dotsOnly(sheet) ? line : [line[0]]).map(
                              ([x, y], a) => (
                                <circle
                                  key={a}
                                  cx={x}
                                  cy={y}
                                  r={bold ? 1.45 : 1}
                                />
                              ),
                            )}
                          </g>
                        ))}
                      </svg>
                    </article>
                  </section>
                )}
              </div>
            ) : (
              <div className="copy">
                {page === 3 ? (
                  <>
                    <p>{t.about}</p>
                    <h2>{t.help}</h2>
                    <p>{t.guide}</p>
                  </>
                ) : (
                  <>
                    <p>{t.contrib}</p>
                    {import.meta.env.VITE_REPO && (
                      <a className="primary" href={import.meta.env.VITE_REPO}>
                        {t.repo}
                        <ArrowRight />
                      </a>
                    )}
                  </>
                )}
                <p>{t.rights}</p>
                <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
                  {t.license}
                </a>{" "}
                · <a href="./software.txt">{t.code}</a>
              </div>
            )}
          </div>
        )}
      </main>
      <footer className="wrap">
        <Logo />
        <p>{t.medical}</p>
        <a href="#about">CC BY-NC-SA 4.0</a>
        {analytics && (
          <>
            <button className="link" onClick={() => ask(true)}>
              {t.cookies}
            </button>
            <button className="link" onClick={() => showPrivacy(true)}>
              {t.privacyDetails}
            </button>
          </>
        )}
      </footer>
      {asking && (
        <ConsentBanner
          t={t}
          choice={consent}
          onDetails={() => showPrivacy(true)}
          onChoose={(value) => {
            setConsent(value);
            decide(value);
            ask(false);
          }}
        />
      )}
      {privacy && (
        <PrivacyDetails t={t} lang={lang} onClose={() => showPrivacy(false)} />
      )}
    </>
  );
}
function ConsentBanner({
  t,
  choice,
  onDetails,
  onChoose,
}: {
  t: Awaited<ReturnType<typeof translation>>["t"];
  choice: "granted" | "denied" | undefined;
  onDetails: () => void;
  onChoose: (value: "granted" | "denied") => void;
}) {
  return (
    <div
      className="consent"
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-text consent-choice"
    >
      <svg
        className="consent-art"
        viewBox="-4 -4 60 54"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {[1, -1].map((s) => (
          <path
            key={s}
            pathLength={1}
            transform={"translate(26 0) scale(" + s + " 1)"}
            d="M0 25 C7 -2 29 1 21 18 Q18 24 11 25 C32 38 6 48 0 25 Q1 13 6 4"
          />
        ))}
      </svg>
      <div className="consent-body">
        <h2 id="consent-title">{t.consentTitle}</h2>
        <p id="consent-text">{t.consentText}</p>
        <p id="consent-choice">{t.consentChoice}</p>
        <div className="consent-actions">
          <button
            className="secondary"
            aria-pressed={choice === "granted" || undefined}
            onClick={() => onChoose("granted")}
          >
            {t.accept}
          </button>
          <button
            className="secondary"
            aria-pressed={choice === "denied" || undefined}
            onClick={() => onChoose("denied")}
          >
            {t.decline}
          </button>
        </div>
        <button className="link" onClick={onDetails}>
          {t.privacyDetails}
        </button>
      </div>
    </div>
  );
}
function PrivacyDetails({
  t,
  lang,
  onClose,
}: {
  t: Awaited<ReturnType<typeof translation>>["t"];
  lang: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const operator = import.meta.env.VITE_PRIVACY_OPERATOR || "Draw Again";
  const contact =
    import.meta.env.VITE_PRIVACY_CONTACT_URL ||
    import.meta.env.VITE_REPO ||
    "https://github.com/vtisza/drawagain";
  const retention = Number(import.meta.env.VITE_GA_RETENTION_MONTHS);
  return (
    <dialog
      className="privacy-details"
      ref={dialog}
      aria-labelledby="privacy-title"
      onClose={onClose}
    >
      <h2 id="privacy-title">{t.privacyDetails}</h2>
      <p>{t.consentText}</p>
      <p>{t.privacyActivity}</p>
      <p>{t.privacyStorage}</p>
      <p>{t.privacyChoice}</p>
      <p>{t.privacyGoogle}</p>
      <dl>
        <dt>{t.privacyOperator}</dt>
        <dd>
          <bdi>{operator}</bdi>
        </dd>
        {Number.isInteger(retention) && retention > 0 && (
          <>
            <dt>{t.privacyRetentionMonths}</dt>
            <dd>{new Intl.NumberFormat(lang).format(retention)}</dd>
          </>
        )}
      </dl>
      <ul>
        <li>
          <a href="https://policies.google.com/technologies/partner-sites">
            {t.privacyGoogleLink}
          </a>
        </li>
        <li>
          <a href="https://support.google.com/analytics/answer/7667196">
            {t.privacyRetention}
          </a>
        </li>
        <li>
          <a href={contact}>{t.privacyContact}</a>
        </li>
      </ul>
      <form method="dialog">
        <button className="secondary" autoFocus>
          {t.privacyClose}
        </button>
      </form>
    </dialog>
  );
}
initializeConsent();
createRoot(document.getElementById("root")!).render(<App />);
