// Google Analytics 4 is loaded only after an affirmative analytics choice.
const id = import.meta.env.VITE_GA_ID as string | undefined;
const legacyKey = "draw-again-analytics";
const key = "draw-again-analytics-v2";
const analyticsDays = 180;
const choiceLifetime = analyticsDays * 86400 * 1000;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

export type Consent = "granted" | "denied" | undefined;
type Choice = { value: NonNullable<Consent>; expires: number };
export const enabled = !!id && /^G-[A-Z0-9]+$/.test(id);

let sessionChoice: Choice | undefined;
let started = false;
let expirationTimer: number | undefined;

function readChoice(): Choice | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const choice = JSON.parse(raw) as Choice;
      if (
        (choice.value === "granted" || choice.value === "denied") &&
        Number.isFinite(choice.expires)
      )
        return choice;
    }
  } catch {
    // The current page can still honor a choice when storage is unavailable.
  }
}

function activeChoice() {
  const choice = sessionChoice ?? readChoice();
  return choice && choice.expires > Date.now() ? choice : undefined;
}

export function storedConsent(): Consent {
  return activeChoice()?.value;
}

function removeCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (name === "_ga" || /^_ga_[A-Z0-9]+$/i.test(name)) {
      for (const domain of new Set([
        "",
        "; domain=" + location.hostname,
        "; domain=" + location.hostname.replace(/^www\./, ""),
      ]))
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }
}

function stop() {
  if (!id) return;
  Object.assign(window, { ["ga-disable-" + id]: true });
  const wasStarted = started;
  started = false;
  window.clearTimeout(expirationTimer);
  removeCookies();
  if (wasStarted) location.reload();
}

export function initializeConsent() {
  if (!enabled) return;
  try {
    // Previously accepted choices did not cover the updated notice.
    // Preserve an existing refusal when moving to the updated notice.
    const legacy = localStorage.getItem(legacyKey);
    if (legacy === "denied" && !localStorage.getItem(key)) setConsent("denied");
    if (legacy !== null) localStorage.removeItem(legacyKey);
    const choice = readChoice();
    if (choice && choice.expires <= Date.now()) localStorage.removeItem(key);
  } catch {}
  if (storedConsent() !== "granted") removeCookies();
}

export function setConsent(value: NonNullable<Consent>) {
  sessionChoice = { value, expires: Date.now() + choiceLifetime };
  try {
    localStorage.setItem(key, JSON.stringify(sessionChoice));
  } catch {}
  if (value === "denied") stop();
}

function checkExpiration() {
  const choice = activeChoice();
  if (choice?.value !== "granted") {
    stop();
    return;
  }
  window.clearTimeout(expirationTimer);
  // A browser timeout cannot represent the full consent lifetime.
  expirationTimer = window.setTimeout(
    checkExpiration,
    Math.min(choice.expires - Date.now(), 2_147_483_647),
  );
}

export function watchConsent(onChange: (choice: Consent) => void) {
  if (!enabled) return;
  const synchronize = (event: StorageEvent) => {
    if (
      event.storageArea !== localStorage ||
      (event.key !== key && event.key !== null)
    )
      return;
    sessionChoice = undefined;
    const choice = storedConsent();
    if (started && choice !== "granted") stop();
    else if (started) checkExpiration();
    onChange(choice);
  };
  window.addEventListener("storage", synchronize);
  return () => window.removeEventListener("storage", synchronize);
}

export function start(language: string) {
  if (!enabled || started || storedConsent() !== "granted") return;
  started = true;
  Object.assign(window, { ["ga-disable-" + id]: false });
  checkExpiration();
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself.
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("set", { site_language: language });
  window.gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: "none",
    cookie_expires: analyticsDays * 86400,
    cookie_update: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
}

export function setLanguage(language: string) {
  if (started && storedConsent() === "granted")
    window.gtag("set", { site_language: language });
}

export function track(name: string, params: Record<string, unknown> = {}) {
  if (started && storedConsent() === "granted")
    window.gtag("event", name, params);
}
