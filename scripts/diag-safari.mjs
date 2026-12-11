import { webkit, devices } from "@playwright/test";
const base = "http://localhost:3100";
const out = [];
const say = (s) => { console.log(s); out.push(s); };
const race = (p, ms, v) => Promise.race([p, new Promise((r) => setTimeout(() => r(v), ms))]);
const browser = await webkit.launch();
say("webkit " + browser.version());
async function run(name, o = {}) {
  const b = await webkit.launch();
  const ctx = await b.newContext({ ...(o.dev ?? {}), viewport: { width: o.w ?? 1440, height: o.h ?? 900 }, javaScriptEnabled: o.js ?? true });
  const page = await ctx.newPage();
  const t0 = Date.now(), pending = new Map(), slow = [], cons = [];
  page.on("request", (r) => pending.set(r, Date.now() - t0));
  page.on("requestfinished", (r) => { const d = Date.now() - t0 - pending.get(r); if (d > 3000) slow.push(`${r.url().slice(21, 110)} ${d}ms`); pending.delete(r); });
  page.on("requestfailed", (r) => { pending.delete(r); });
  page.on("crash", () => cons.push("CRASH")); page.on("pageerror", (e) => cons.push(e.message)); page.on("console", (m) => m.type() === "error" && cons.push(m.text().slice(0, 120)));
  let dcl = "-"; page.on("domcontentloaded", () => { dcl = Date.now() - t0; });
  if (o.abort) await page.route((u) => o.abort.test(u.href), (r) => r.abort());
  if (o.html) await page.route(base + (o.path ?? "/"), async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: o.html(await res.text()) }); });
  let ok = true; try { await page.goto(base + (o.path ?? "/"), { timeout: 15000 }); } catch { ok = false; }
  const ms = Date.now() - t0;
  say(`${ok ? "OK  " : "HANG"} ${name} load=${ms} dcl=${dcl}${cons.length ? " err:" + cons.slice(0, 3).join(" | ") : ""}`);
  if (slow.length) say("   slow: " + slow.slice(0, 4).join("; "));
  if (!ok) {
    say("   pending: " + ([...pending].map(([r, t]) => `${r.resourceType()} ${r.url().slice(21, 110)} @${t}`).join("; ") || "none"));
    const ev = (f) => race(page.evaluate(f).catch((e) => "ERR " + e.message.slice(0, 80)), 4000, "MAIN THREAD BLOCKED");
    say("   state: " + JSON.stringify(await ev(() => ({ rs: document.readyState, y: scrollY, imgs: [...document.images].filter((i) => !i.complete).map((i) => [i.currentSrc.slice(21, 90), i.loading, Math.round(i.getBoundingClientRect().top)]) }))));
  }
  await race(b.close(), 5000);
  return ok;
}
const css = (s) => ({ html: (h) => h.replace("</head>", `<style>${s}</style></head>`) });
const drop = (re) => ({ html: (h) => h.replace(re, "") });

const D = devices["Desktop Safari"], L = { locale: "ru-RU", timezoneId: "Asia/Almaty" };
say(JSON.stringify(D));
await run("full", { dev: { ...D, ...L } });
await run("full again", { dev: { ...D, ...L } });
await run("only dsf2", { dev: { deviceScaleFactor: 2 } });
await run("only ua", { dev: { userAgent: D.userAgent } });
await run("only locale", { dev: { locale: "ru-RU" } });
await run("only tz", { dev: { timezoneId: "Asia/Almaty" } });
await run("full 1366x768", { w: 1366, h: 768, dev: { ...D, ...L } });
const F = { ...D, ...L };
await run("no JS", { dev: F, js: false });
await run("no scripts", { dev: F, abort: /\.js/ });
await run("no rsc", { dev: F, abort: /_rsc=/ });
await run("no images", { dev: F, abort: /_next\/image/ });
await run("no charyn", { dev: F, abort: /charyn/ });
await run("no kolsai", { dev: F, abort: /kolsai/ });
await run("no istanbul", { dev: F, abort: /istanbul/ });
await run("no fonts", { dev: F, abort: /woff/ });
await run("drop charyn img", { dev: F, ...drop(/<img[^>]*charyn[^>]*>/) });
await run("no lazy", { dev: F, html: (h) => h.replaceAll('loading="lazy"', "") });
await run("no departures", { dev: F, ...css("[aria-labelledby=dep]{display:none!important}") });
await run("no form", { dev: F, ...css("form{display:none!important}") });
await run("no date input", { dev: F, ...css("input[type=date]{display:none!important}") });
await run("no gradients", { dev: F, ...css("[class*=bg-gradient]{background:none!important}") });
for (const n of ["charyn", "kolsai"]) for (const w of [640, 750, 828, 1080, 1920, 3840]) await run(n + " w" + w, { dev: F, path: `/_next/image?url=%2Fphotos%2F${n}.jpg&w=${w}&q=75` });
await run("full end", { dev: F });
console.log("::notice title=DIAG::" + out.join("\n").replaceAll("%", "%25").replaceAll("\n", "%0A"));
process.exit(0);
