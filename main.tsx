import { direction, normalize } from "./language.ts";
import React, { useState, useEffect } from "react";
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
import type { Family } from "./geometry.ts";
import {
  families,
  groups,
  kinds,
  isGroup,
  isKind,
  gallery,
  plan,
  sheetPaths,
  tipKey,
  type Kind,
} from "./exercises.ts";
import { pictureIds, findPicture, fitPicture, type Group } from "./pictures.ts";
import { languages, translation } from "./translations";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/lora/600.css";
import { printScript } from "./scripts";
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
function Tile({ kind, title }: { kind: Family; title: string }) {
  const index = families.indexOf(kind);
  const shapes = [
    "M18 53 Q38 -8 60 53 T102 53 T144 53 T186 53 T228 53",
    "M124 53 c-7 -8 -15 5 -5 11 c20 11 32 -21 10 -30 c-33 -14 -52 34 -15 48 c49 17 74 -51 24 -68 c-54 -18 -93 42 -56 80",
    "M18 78 L53 24 88 78 123 24 158 78 193 24 228 78",
    "M72 85 C-25 16 60 1 72 35 C87 0 167 18 72 85 M174 85 C77 16 162 1 174 35 C189 0 269 18 174 85",
    "M72 16 a36 36 0 1 1 -.1 0 M174 16 a36 36 0 1 1 -.1 0",
  ];
  return (
    <a href={"#library/" + kind} className={"tile c" + index}>
      <svg viewBox="0 0 246 105" aria-hidden="true">
        {index === 5 ? (
          [23, 81, 39, 68, 24, 76].map((y, i) => (
            <circle key={i} cx={22 + i * 40} cy={y} r={5} fill="currentColor" />
          ))
        ) : (
          <>
            <path
              d={shapes[index]}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeDasharray="7 9"
              strokeLinecap="round"
            />
            <circle
              cx={[18, 124, 18, 72, 72][index]}
              cy={[53, 53, 78, 85, 16][index]}
              r="6"
              fill="currentColor"
            />
          </>
        )}
      </svg>
      <span>
        {title}
        <ArrowRight size={21} />
      </span>
    </a>
  );
}
const groupColors: Record<Group, string> = {
  animals: "c1",
  nature: "c0",
  objects: "c2",
};
function GroupTile({ group, title }: { group: Group; title: string }) {
  return (
    <a href={"#library/" + group} className={"tile " + groupColors[group]}>
      <svg viewBox="0 0 246 105" aria-hidden="true">
        {pictureIds(group, 0)
          .slice(0, 3)
          .flatMap((id, n) =>
            fitPicture(findPicture(id), 0, {
              x: 8 + n * 80,
              y: 6,
              w: 70,
              h: 93,
            }).flat(),
          )
          .map((line, j) => (
            <polyline
              key={j}
              points={line.join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray="6 7"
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
    [open, toggle] = useState(false);
  useEffect(() => {
    let active = true;
    setFailed(false);
    translation(requested)
      .then((result) => {
        if (!active) return;
        if (result.lang !== requested) {
          replaceLanguage(result.lang);
          setLang(result.lang);
        }
        setCurrent(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [requested, attempt]);
  const [path, id] = hash.slice(1).split("/");
  const page = Math.max(0, routes.indexOf(path)),
    single = page === 2 && isKind(id),
    browsing = single && isGroup(id);
  const [level, L] = useState(0),
    [seed, S] = useState("42"),
    [count, C] = useState("9"),
    [letter, P] = useState(false),
    [large, A] = useState(false),
    [bold, B] = useState(false),
    [selected, F] = useState<Kind[]>([...kinds]),
    [i, I] = useState(0),
    [busy, D] = useState(false),
    [error, E] = useState(false);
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
    document.title = t.nav[page] + " · Draw Again";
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
      : [{ kind: id as Kind }]
    : plan(selected, Math.min(40, +count || 0), +seed, level);
  const sheet = pages[i],
    kind = sheet?.kind;
  async function save() {
    if (!kind || loading || busy) return;
    D(true);
    E(false);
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
        "Draw-Again-" +
          lang +
          "-" +
          (single && sheet.picture ? sheet.picture : seed) +
          ".pdf",
      );
    } catch (e) {
      console.error(e);
      E(true);
    } finally {
      D(false);
    }
  }
  const cards = (list: readonly Kind[]) => (
    <div className="tiles">
      {list.map((k) =>
        isGroup(k) ? (
          <GroupTile key={k} group={k} title={t.names[k]} />
        ) : (
          <Tile key={k} kind={k} title={t.names[k]} />
        ),
      )}
    </div>
  );
  const choices = (list: readonly Kind[], legend: string) => (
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
        replaceLanguage(e.target.value);
        setLang(e.target.value);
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
              <img src="./hands.png" alt="" />
            </div>
            <section>
              <div className="wrap">
                <div className="row">
                  <h2>{t.explore}</h2>
                  <a href="#library">
                    {t.all} <ArrowRight size={20} />
                  </a>
                </div>
                {cards(["waves", "spirals", "animals", "nature"])}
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
            <h1>{single ? t.names[id as Family] : t.nav[page]}</h1>
            {page === 2 && !single ? (
              <>
                <p>{t.single}</p>
                {cards(families)}
                <h2 className="group-title">{t.names.pictures}</h2>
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
                      {choices(families, t.categories)}
                      {choices(groups, t.names.pictures)}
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
                      <h2>{t.names[kind]}</h2>
                      <p style={{ fontSize: large ? "1.25em" : "1em" }}>
                        {t.tips[tipKey(kind)]}
                      </p>
                      <svg
                        role="img"
                        aria-label={t.names[kind]}
                        viewBox="0 0 100 120"
                      >
                        {sheetPaths(sheet, level, +seed + i).map((line, j) => (
                          <g key={j}>
                            {kind !== "dots" && (
                              <polyline
                                points={line.join(" ")}
                                fill="none"
                                stroke="#333"
                                strokeWidth={bold ? 0.85 : 0.45}
                                strokeDasharray="1.8 1.8"
                                strokeLinecap="round"
                              />
                            )}
                            {(kind === "dots" ? line : [line[0]]).map(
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
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
