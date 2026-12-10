#!/usr/bin/env node
/**
 * Создаёт файлы «ПОСМОТРЕТЬ-САЙТ.html» и «ПОСМОТРЕТЬ-ПОЛИТИКУ.html» в корне проекта.
 * Каждый файл — полная копия страницы: картинки, шрифты, стили и скрипты встроены внутрь,
 * поэтому копия открывается двойным кликом, без сервера и без интернета.
 *
 * Запуск: node scripts/make-preview.mjs
 */
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = process.env.PREVIEW_PORT || "3199";
const base = process.env.PREVIEW_URL || `http://127.0.0.1:${port}`;
const MAIN_FILE = "ПОСМОТРЕТЬ-САЙТ.html";
const PRIVACY_FILE = "ПОСМОТРЕТЬ-ПОЛИТИКУ.html";

async function reachable() {
  try {
    const res = await fetch(`${base}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}

let server = null;
if (!(await reachable())) {
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  server = spawn(process.execPath, [nextBin, "start", "-p", port], { cwd: root, stdio: "ignore" });
  for (let i = 0; i < 80; i++) {
    if (await reachable()) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!(await reachable())) {
    server.kill();
    console.error("Не удалось запустить сервер. Сначала выполните `npm run build`.");
    process.exit(1);
  }
}

// Уменьшаем картинки для копии (если установлен sharp)
let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  // оставляем картинки как есть
}

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

async function toDataUri(absPath, { shrink = false } = {}) {
  const buffer = await fs.readFile(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  if (shrink && sharp && (ext === ".jpg" || ext === ".jpeg")) {
    try {
      const small = await sharp(buffer)
        .rotate()
        .resize({ width: 900, withoutEnlargement: true })
        .jpeg({ quality: 74, mozjpeg: true })
        .toBuffer();
      return `data:image/jpeg;base64,${small.toString("base64")}`;
    } catch {
      // встраиваем оригинал
    }
  }
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

async function embedFonts(css) {
  const names = new Set([...css.matchAll(/(?:static\/media\/|\.\.\/media\/)([\w.-]+)/g)].map((m) => m[1]));
  const fonts = new Map();
  for (const name of names) {
    try {
      fonts.set(name, await toDataUri(path.join(root, ".next", "static", "media", name)));
    } catch {
      // файла нет — оставляем как есть
    }
  }
  return css.replace(
    /url\(["']?(?:\.\.\/media\/|\/?(?:_next\/)?static\/media\/)([\w.-]+)["']?\)/g,
    (match, name) => (fonts.has(name) ? `url(${fonts.get(name)})` : match),
  );
}

// Прозрачная точка 1×1 — вместо неё браузер не обращается к диску при предзагрузке.
const TINY_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// React при запуске повторно запрашивает файлы скриптов. В копии они уже встроены,
// поэтому такие запросы заменяем на пустые метки — без обращения к диску.
const guard = `<script>(function(){var a=Node.prototype.appendChild,b=Node.prototype.insertBefore;function f(n){if(n&&n.tagName==="SCRIPT"&&n.getAttribute&&/^\\/_next\\/static\\/chunks\\//.test(n.getAttribute("src")||"")){var d=document.createElement("script");d.type="text/plain";d.setAttribute("src",n.getAttribute("src"));return d}return n}Node.prototype.appendChild=function(n){return a.call(this,f(n))};Node.prototype.insertBefore=function(n,r){return b.call(this,f(n),r)}})();</script>`;

const banner = `<style>.pv-chip{position:fixed;right:12px;bottom:16px;z-index:9999;max-width:300px;background:#fff200;color:#111;border:3px solid #111;border-radius:16px;padding:10px 14px;font:600 13px/1.35 system-ui,sans-serif;box-shadow:4px 4px 0 #111}@media(max-width:767px){.pv-chip{bottom:84px}}</style>
<div class="pv-chip">Это предпросмотр — копия сайта. Заявки и редактирование здесь не работают.<button onclick="this.parentNode.remove()" style="margin-left:6px;border:0;background:none;font-weight:700;text-decoration:underline;cursor:pointer">Скрыть</button></div>`;

// Ссылки между страницами копии открываем как обычные ссылки (без клиентской маршрутизации Next).
const plainLinks = `<script>["click","mouseover","touchstart"].forEach(function(t){window.addEventListener(t,function(e){var a=e.target&&e.target.closest&&e.target.closest("a[data-pv-link]");if(a){e.stopImmediatePropagation();}},true)});</script>`;

async function buildPage(urlPath, fileName, { homeFile, privacyFile }) {
  const res = await fetch(base + urlPath);
  if (!res.ok) throw new Error(`Не удалось загрузить ${urlPath}: ${res.status}`);
  let html = await res.text();

  // 1. Стили — внутрь файла
  for (const match of [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="\/_next\/([^"]+)"[^>]*>/g)]) {
    const cssFile = path.join(root, ".next", match[1]);
    try {
      const css = await embedFonts(await fs.readFile(cssFile, "utf8"));
      html = html.replace(match[0], () => `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`);
    } catch {
      // файла нет — оставляем ссылку
    }
  }

  // 2. Скрипты — внутрь файла
  for (const match of [...html.matchAll(/<script[^>]*src="\/_next\/([^"]+)"[^>]*><\/script>/g)]) {
    if (/noModule/i.test(match[0])) {
      html = html.replace(match[0], () => "");
      continue;
    }
    try {
      let js = (await fs.readFile(path.join(root, ".next", match[1]), "utf8")).replace(/<\/script/gi, "<\\/script");
      // Движок Next определяет файл скрипта по его адресу — подставляем адрес для встроенного скрипта.
      if (/turbopack-/.test(match[1])) {
        js = js.replace('script[src="${t}"]', 'script[src="${t}"],script[data-pv-chunk="${t}"]');
      }
      const src = `/_next/${match[1]}`;
      const setup = `window.__pvReal=document.currentScript;window.__pvFake={src:${JSON.stringify(src)},getAttribute:function(n){return n==="src"?${JSON.stringify(src)}:(window.__pvReal?window.__pvReal.getAttribute(n):null)}};Object.defineProperty(document,"currentScript",{configurable:true,get:function(){return window.__pvFake}});`;
      const marker = `<script type="text/plain" data-pv-chunk="${src}"></script>`;
      // Главный скрипт запускаем после разбора страницы — иначе он не видит данные страницы.
      const isEntry = match.index > html.indexOf('<script id="_R_">');
      const block = isEntry
        ? `<script>${setup}document.addEventListener("DOMContentLoaded",function(){try{${js}}finally{delete document.currentScript}});</script>${marker}`
        : `<script>${setup}</script><script>${js}</script><script>delete document.currentScript;</script>${marker}`;
      html = html.replace(match[0], () => block);
    } catch {
      // файла нет — оставляем ссылку
    }
  }

  // 3. Картинки и логотипы — внутрь файла (и в разметке, и в коде страницы)
  const images = new Set(
    [...html.matchAll(/<img[^>]*\ssrc="\/(images\/[^"]+|logo\.svg|logo-mark\.svg)"/g)].map((m) => m[1]),
  );
  html = html.replace(/(<link rel="preload" as="image" href=")\/images\/[^"]+(")/g, `$1${TINY_GIF}$2`);
  for (const rel of images) {
    try {
      const uri = await toDataUri(path.join(root, "public", rel), { shrink: true });
      html = html.split(`/${rel}`).join(uri);
    } catch {
      // файла нет — оставляем ссылку
    }
  }

  // 4. Ссылки между страницами копии и служебные правки
  html = html
    .replace(/ crossorigin(?:="")?/g, "")
    .replace(/<head([^>]*)>/, (match, attrs) => `<head${attrs}>${guard}`)
    // шрифты и стили уже встроены — повторная загрузка не нужна
    .replace(/(<link rel="preload"[^>]*href=")\/_next\/static\/chunks\/[^"]+(")/g, "$1data:,$2")
    .replace(/\/_next\/static\/media\/[\w.-]+\.(?:ttf|woff2?)/g, "data:,")
    .replace(/\/_next\/static\/chunks\/[\w.-]+\.css/g, "data:text/css,")
    .replace(/\/icon\.svg/g, "data:,")
    // адреса страниц копии
    .replace(/<a\b([^>]*?)\shref="\/privacy"/g, (match, attrs) => `<a${attrs} href="${privacyFile}" data-pv-link=""`)
    .replace(/<a\b([^>]*?)\shref="\/"/g, (match, attrs) => `<a${attrs} href="${homeFile}" data-pv-link=""`)
    .replace(/href:"\/privacy"/g, `href:"${privacyFile}"`)
    .replace(/href:"\/"/g, `href:"${homeFile}"`)
    .replace("</body>", () => `${banner}\n${plainLinks}\n</body>`);

  await fs.writeFile(path.join(root, fileName), html, "utf8");
  return html.length;
}

try {
  const mainSize = await buildPage("/", MAIN_FILE, { homeFile: MAIN_FILE, privacyFile: PRIVACY_FILE });
  const privacySize = await buildPage("/privacy", PRIVACY_FILE, { homeFile: MAIN_FILE, privacyFile: PRIVACY_FILE });
  await fs.rm(path.join(root, "preview"), { recursive: true, force: true });
  console.log(
    `Готово: ${MAIN_FILE} (${(mainSize / 1024 / 1024).toFixed(1)} МБ) и ${PRIVACY_FILE} (${(privacySize / 1024 / 1024).toFixed(1)} МБ).`,
  );
} finally {
  if (server) server.kill();
}
