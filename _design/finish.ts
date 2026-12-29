// 사이트를 만든 뒤 마무리합니다.
// 0. 글 안에서 링크한 자료와 sources.yml 의 자료를 논문, 강의, 유튜브, 책, 포스트로 나눠 첫 화면에 모읍니다.
// 1. 글 안의 첫 이미지나 GIF를 첫 화면 목록에 넣습니다. 없으면 아무 그림도 넣지 않습니다.
// 2. 기본 언어는 영어입니다. 영어판(en.qmd)이 있는 글은 글이름/ 이 영어, 글이름/ko.html 이 한국어입니다.
//    영어판이 없는 글은 글이름/ 이 한국어이고, 영어 첫 화면에 "in Korean" 이 붙습니다.
// 3. 영어판이 있는 페이지 위쪽에 KO / EN 버튼을 넣습니다.
import { parse } from "stdlib/yaml";

const site = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site";
const read = (p: string) => { try { return Deno.readTextFileSync(`${site}/${p}`); } catch { return ""; } };
const at = (href: string, page: string) => { const p = new URL(href, `http://x/${page}`).pathname.slice(1); return p === "" || p.endsWith("/") ? p + "index.html" : p; };

/* 영어판을 기본 주소로 옮기기. 예전 영어 주소는 새 주소로 넘깁니다 */
const move = (to: string) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Taehyun Cho</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace("${to}" + location.search + location.hash)</script></head><body><a href="${to}">Continue</a></body></html>`;
for (const d of Deno.readDirSync(`${site}/posts`)) {
  const dir = `${site}/posts/${d.name}`;
  if (!d.isDirectory || !read(`posts/${d.name}/en.html`)) continue;
  Deno.renameSync(`${dir}/index.html`, `${dir}/ko.html`);
  Deno.renameSync(`${dir}/en.html`, `${dir}/index.html`);
  Deno.writeTextFileSync(`${dir}/en.html`, move("./"));
}
// 원고 폴더를 ko 로 지으면 Quarto 가 "lang: ko" 를 폴더 주소로 착각해서, korean 으로 두고 여기서 ko 로 옮깁니다
try { Deno.removeSync(`${site}/ko`, { recursive: true }); } catch { /* 처음이면 없음 */ }
Deno.renameSync(`${site}/korean`, `${site}/ko`);
Deno.mkdirSync(`${site}/en`, { recursive: true });
Deno.writeTextFileSync(`${site}/en/index.html`, move("../"));
const map = read("sitemap.xml");
if (map) Deno.writeTextFileSync(`${site}/sitemap.xml`, map.replace(/(posts\/[^/<]+\/)index\.html/g, (m, d) => read(d + "ko.html") ? d + "ko.html" : m).replace(/(posts\/[^/<]+\/)en\.html/g, "$1").replace(/blog\/index\.html/g, "blog/").replace(/blog\/korean\/index\.html/g, "blog/ko/"));

function home(page: string, en: boolean) {
  const up = en ? "" : "../";
  let html = read(page);
  const fix = (block: string, feature: boolean) => {
    const href = block.match(/<a (?:class="row" )?href="([^"]+)"/)?.[1];
    if (!href || /^https?:/.test(href)) return block;
    const eng = at(href, page), ko = eng.replace(/index\.html$/, "ko.html");
    const has = read(ko) !== "", path = has && !en ? ko : eng, post = read(path);
    if (!post) return block;
    let out = block;
    if (has) {
      const title = post.match(/<h1[^>]*class="title[^"]*"[^>]*>([\s\S]*?)<\/h1>/)?.[1].trim();
      out = out.replace(`href="${href}"`, () => `href="${up}${path.replace(/index\.html$/, "")}"`);
      if (title) out = out.replace(/<strong>[\s\S]*?<\/strong>/, () => `<strong>${title}</strong>`);
    } else if (en) out = out.replace(/(<span class="when"><b[^>]*>[^<]*)(<\/b>)/, "$1, in Korean$2").replace("<strong>", '<strong lang="ko">');
    const src = post.match(/<img[^>]*\ssrc="([^"]+)"/)?.[1];
    if (out.includes('class="pic"') || !src || src.startsWith("data:")) return out;
    const pic = `<span class="pic"><img src="${/^https?:/.test(src) ? src : up + at(src, path)}" alt="" loading="lazy"></span>`;
    return feature
      ? out.replace('class="feature"', 'class="feature has-pic"').replace(/(<a href="[^"]*"[^>]*>)/, (m) => m + pic)
      : out.replace('class="item ', 'class="item has-pic ').replace("</strong></a>", () => `</strong>${pic}</a>`);
  };
  html = html.replace(/<li class="item (?:own|key)[^"]*"[\s\S]*?<\/li>/g, (b) => fix(b, false));
  html = html.replace(/<div class="feature[^"]*">[\s\S]*?<\/div>/g, (b) => fix(b, true));
  Deno.writeTextFileSync(`${site}/${page}`, html);
}
home("index.html", true);
home("ko/index.html", false);

/* 자료 모으기 */
const KINDS: [string, string, string, RegExp | null][] = [
  ["논문", "Paper", "paper", /^(www\.)?(arxiv\.org|openreview\.net|doi\.org|dl\.acm\.org|jmlr\.org|proceedings\.mlr\.press|(proceedings|papers)\.(neurips|nips)\.cc|aclanthology\.org)$/],
  ["강의", "Course", "course", null],
  ["유튜브", "YouTube", "youtube", /^((www|m)\.)?(youtube\.com|youtu\.be)$/],
  ["책", "Book", "book", null],
  ["포스트", "Article", "post", null],
];
type Source = { url: string; kind: string; title: string; date: string; named: boolean; from: { href: string; title: string }[] };
const plain = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const same = (url: string) => { const u = new URL(url.replace(/&amp;/g, "&")), v = u.searchParams.get("v");
  if (/youtu/.test(u.hostname) && (v || u.hostname === "youtu.be")) return "yt:" + (v ?? u.pathname.slice(1));
  return (u.hostname.replace(/^www\./, "") + u.pathname + u.search).replace(/^arxiv\.org\/(?:abs|pdf|html)\/([\d.]+?)(?:v\d+)?(?:\.pdf)?$/, "arxiv:$1").replace(/\/$/, ""); };
const esc = (s: string) => s.replace(/&(?!\w+;|#\d+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function sources(page: string, en: boolean) {
  const found = new Map<string, Source>(), up = en ? "" : "../";
  const add = (s: Omit<Source, "from">, from?: Source["from"][0]) => { const k = same(s.url), old = found.get(k) ?? { ...s, from: [] };
    if (s.date > old.date) old.date = s.date; if (s.named && !old.named) { old.title = s.title; old.named = true; } if (from && !old.from.some((f) => f.href === from.href)) old.from.push(from); found.set(k, old); };
  for (const s of (parse(Deno.readTextFileSync("sources.yml")) ?? []) as Record<string, unknown>[]) {
    if (!KINDS.some((k) => k[0] === s.kind)) throw new Error(`sources.yml: kind 는 논문, 강의, 유튜브, 책, 포스트 중 하나여야 합니다 (${s.title})`);
    add({ url: esc(String(s.path)), kind: String(s.kind), title: esc(String(s.title)), named: true, date: s.date instanceof Date ? s.date.toISOString().slice(0, 10) : String(s.date) });
  }
  for (const d of Deno.readDirSync(`${site}/posts`)) {
    if (!d.isDirectory) continue;
    const dir = `posts/${d.name}/`, path = !en && read(dir + "ko.html") ? dir + "ko.html" : dir + "index.html", post = read(path);
    const start = post.indexOf('id="title-block-header"'), body = post.slice(start, post.indexOf('<footer class="foot"', start));
    if (start < 0) continue;
    const date = Deno.readTextFileSync(dir + "index.qmd").match(/^date:\s*["']?(\d{4}-\d\d-\d\d)/m)?.[1] ?? "2026-12-25", title = plain(post.match(/<h1[^>]*class="title[^"]*"[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
    for (const [, tag, text] of body.matchAll(/<a\s([^>]*)>([\s\S]*?)<\/a>/g)) {
      const get = (n: string) => tag.match(new RegExp(`(?:^|\\s)${n}="([^"]*)"`))?.[1], url = get("href") ?? "", cls = (get("class") ?? "").split(/\s+/);
      if (!/^https?:/.test(url) || cls.includes("skip")) continue;
      const kind = KINDS.find((k) => cls.includes(k[2])) ?? KINDS.find((k) => k[3]?.test(new URL(url).hostname));
      if (kind) add({ url, kind: kind[0], title: get("title") ?? plain(text), named: !!get("title"), date }, { href: up + path.replace(/index\.html$/, ""), title });
    }
  }
  const all = [...found.values()].sort((a, b) => b.date.localeCompare(a.date)), name = (k: string) => en ? KINDS.find((x) => x[0] === k)![1] : k;
  const day = (s: string) => { const [y, m, d] = s.split("-").map(Number); return en ? new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : `${y}. ${m}. ${d}.`; };
  const tabs = KINDS.map(([k]) => [k, all.filter((s) => s.kind === k).length] as const).filter(([, n]) => n)
    .map(([k, n], i) => `${i ? "" : '<i class="gap"></i>'}<button type="button" data-cat="${k}">${name(k)} <span>${n}</span></button>`).join("");
  const rows = all.map((s) => `<li class="item out" data-cats="${s.kind}" hidden><a class="row" href="${s.url}" target="_blank" rel="noopener"><span class="when"><b>${name(s.kind)}</b><span>${day(s.date)}</span></span><strong>${s.title}</strong></a>${s.from.length ? `<p class="from"><span>${en ? "Mentioned in" : "소개한 글"}</span>${s.from.map((f) => `<a href="${f.href}">${f.title}</a>`).join("")}</p>` : ""}</li>`).join("\n");
  const html = read(page);
  if (!html.includes("<!--source-tabs-->") || !html.includes("<!--sources-->")) throw new Error("첫 화면에서 자료 넣을 자리를 찾지 못했습니다.");
  Deno.writeTextFileSync(`${site}/${page}`, html.replace("<!--source-tabs-->", () => tabs).replace("<!--sources-->", () => rows));
}
sources("index.html", true);
sources("ko/index.html", false);

const pages = ["index.html", "ko/index.html"];
for (const d of Deno.readDirSync(`${site}/posts`)) if (d.isDirectory) pages.push(`posts/${d.name}/index.html`, `posts/${d.name}/ko.html`);
for (const page of pages) {
  let html = read(page);
  if (!html) continue;
  const front = !page.startsWith("posts/"), two = front || read(page.replace(/[^/]+$/, "ko.html")) !== "";
  const en = page === "index.html" || (!front && two && page.endsWith("/index.html"));
  const ko = front ? (en ? "ko/" : "./") : "ko.html", eng = front ? (en ? "./" : "../") : "./";
  if (two) {
    const on = (b: boolean) => b ? ' class="on" aria-current="true"' : "";
    html = html.replace(/(<ul class="navbar-nav[\s\S]*?<\/ul>)/, (m) => `${m}\n<div class="lang"><a href="${eng}" lang="en" hreflang="en" aria-label="English"${on(en)}>EN</a><a href="${ko}" lang="ko" hreflang="ko" aria-label="한국어"${on(!en)}>KO</a></div>`);
    const base = "https://talium0713.github.io/blog/", dir = front ? "" : page.replace(/[^/]+$/, "");
    html = html.replace("</head>", `<link rel="alternate" hreflang="en" href="${base}${dir}">\n<link rel="alternate" hreflang="ko" href="${base}${dir}${front ? "ko/" : "ko.html"}">\n<link rel="alternate" hreflang="x-default" href="${base}${dir}">\n</head>`);
  }
  const root = front ? "./" : en ? "../../" : "../../ko/";
  html = html.replace(/<a class="navbar-brand"[^>]*>|<a href="[^"]*" class="navbar-brand[^>]*>/g, (m) => m.replace(/href="[^"]*"/, `href="${root}"`))
    .replace(/(<a class="nav-link[^>]*?)href="[^"]*"([^>]*>\s*<span class="menu-text">)블로그/g, `$1href="${root}"$2${en ? "Blog" : "블로그"}`);
  if (front && !en) html = html.replace(/<a class="nav-link(?= |")(?! active)([^>]*>\s*<span class="menu-text">블로그)/, '<a class="nav-link active$1');
  if (en) html = html.replace(/(<span class="menu-text">)홈페이지/g, "$1Homepage").replace(/(<a href="https:\/\/talium0713\.github\.io">)홈페이지/g, "$1Homepage");
  Deno.writeTextFileSync(`${site}/${page}`, html);
}
