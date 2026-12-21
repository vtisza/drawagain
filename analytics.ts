// Google Analytics 4. Loads only after the visitor accepts the consent
// banner, and only in builds where VITE_GA_ID is set.
const id = import.meta.env.VITE_GA_ID as string | undefined;
const key = "draw-again-analytics";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

export type Consent = "granted" | "denied" | undefined;
export const enabled = !!id && /^G-[A-Z0-9]+$/.test(id);

export function storedConsent(): Consent {
  try {
    const value = localStorage.getItem(key);
    return value === "granted" || value === "denied" ? value : undefined;
  } catch {
    return undefined;
  }
}

let started = false;
let pending: [string, Record<string, unknown>][] = [];

export function setConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(key, value);
  } catch {}
  if (value === "denied" && started) {
    // Withdrawal: remove the Analytics cookies and stop the loaded tag.
    for (const c of document.cookie.split(";")) {
      const name = c.split("=")[0].trim();
      if (name === "_ga" || name.startsWith("_ga_"))
        for (const domain of [
          "",
          "; domain=" + location.hostname.replace(/^www\./, ""),
        ])
          document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
    location.reload();
  }
}

export function start(language: string) {
  if (!enabled || started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("set", { site_language: language });
  window.gtag("config", id);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
  for (const [name, params] of pending) window.gtag("event", name, params);
  pending = [];
}

export function setLanguage(language: string) {
  if (started) window.gtag("set", { site_language: language });
}

// Events before consent are held in memory for this page only and sent
// if the visitor accepts; they are discarded otherwise.
export function track(name: string, params: Record<string, unknown> = {}) {
  if (!enabled) return;
  if (started) window.gtag("event", name, params);
  else if (storedConsent() !== "denied" && pending.length < 50)
    pending.push([name, params]);
}
