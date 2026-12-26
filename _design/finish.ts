// 사이트를 만든 뒤 마무리합니다.
// 1. 글 안의 첫 이미지나 GIF를 첫 화면 목록에 넣습니다. 없으면 아무 그림도 넣지 않습니다.
// 2. 영어 첫 화면에서는 en.qmd 가 있는 글을 영어 제목과 주소로 바꾸고, 없는 글에는 "In Korean" 을 붙입니다.
// 3. 영어판이 있는 페이지 위쪽에 KO / EN 버튼을 넣습니다.
const site = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site";
const read = (p: string) => { try { return Deno.readTextFileSync(`${site}/${p}`); } catch { return ""; } };
const at = (href: string, page: string) => { const p = new URL(href, `http://x/${page}`).pathname.slice(1); return p === "" || p.endsWith("/") ? p + "index.html" : p; };

function home(page: string, en: boolean) {
  const up = en ? "../" : "";
  let html = read(page);
  const fix = (block: string, feature: boolean) => {
    const href = block.match(/<a (?:class="row" )?href="([^"]+)"/)?.[1];
    if (!href || /^https?:/.test(href)) return block;
    const ko = at(href, page), eng = ko.replace(/index\.html$/, "en.html");
    const has = en && read(eng) !== "", path = has ? eng : ko, post = read(path);
    if (!post) return block;
    let out = block;
    if (has) {
      const title = post.match(/<h1[^>]*class="title[^"]*"[^>]*>([\s\S]*?)<\/h1>/)?.[1].trim();
      out = out.replace(`href="${href}"`, () => `href="${up}${eng}"`);
      if (title) out = out.replace(/<strong>[\s\S]*?<\/strong>/, () => `<strong>${title}</strong>`);
    } else if (en) out = out.replace(/(<span class="when"><b[^>]*>[^<]*)(<\/b>)/, "$1, in Korean$2").replace("<strong>", '<strong lang="ko">');
    const src = post.match(/<img[^>]*\ssrc="([^"]+)"/)?.[1];
    if (out.includes('class="pic"') || !src || src.startsWith("data:")) return out;
    const pic = `<span class="pic"><img src="${/^https?:/.test(src) ? src : up + at(src, path)}" alt="" loading="lazy"></span>`;
    return feature
      ? out.replace('class="feature"', 'class="feature has-pic"').replace(/(<a href="[^"]*"[^>]*>)/, (m) => m + pic)
      : out.replace('class="item ', 'class="item has-pic ').replace("</strong></a>", () => `</strong>${pic}</a>`);
  };
  html = html.replace(/<li class="item (?:own|key)"[\s\S]*?<\/li>/g, (b) => fix(b, false));
  html = html.replace(/<div class="feature">[\s\S]*?<\/div>/g, (b) => fix(b, true));
  Deno.writeTextFileSync(`${site}/${page}`, html);
}
home("index.html", false);
home("en/index.html", true);

const pages = ["index.html", "en/index.html"];
for (const d of Deno.readDirSync(`${site}/posts`)) if (d.isDirectory) pages.push(`posts/${d.name}/index.html`, `posts/${d.name}/en.html`);
for (const page of pages) {
  let html = read(page);
  if (!html) continue;
  const front = !page.startsWith("posts/"), en = page.startsWith("en/") || page.endsWith("/en.html");
  const ko = front ? (en ? "../" : "./") : "./", eng = front ? (en ? "./" : "en/") : "en.html";
  if (front || read(page.replace(/[^/]+$/, "en.html"))) {
    const on = (b: boolean) => b ? ' class="on" aria-current="true"' : "";
    html = html.replace(/(<ul class="navbar-nav[\s\S]*?<\/ul>)/, (m) => `${m}\n<div class="lang"><a href="${ko}" lang="ko" hreflang="ko" aria-label="한국어"${on(!en)}>KO</a><a href="${eng}" lang="en" hreflang="en" aria-label="English"${on(en)}>EN</a></div>`);
    const base = "https://talium0713.github.io/blog/", dir = front ? "" : page.replace(/[^/]+$/, "");
    html = html.replace("</head>", `<link rel="alternate" hreflang="ko" href="${base}${dir}">\n<link rel="alternate" hreflang="en" href="${base}${dir}${front ? "en/" : "en.html"}">\n</head>`);
  }
  if (en) {
    const root = front ? "./" : "../../en/";
    html = html.replace(/<a class="navbar-brand"[^>]*>|<a href="[^"]*" class="navbar-brand[^>]*>/g, (m) => m.replace(/href="[^"]*"/, `href="${root}"`))
      .replace(/(<a class="nav-link[^>]*?)href="[^"]*"([^>]*>\s*<span class="menu-text">)블로그/g, `$1href="${root}"$2Blog`)
      .replace(/(<span class="menu-text">)홈페이지/g, "$1Homepage").replace(/(<a href="https:\/\/talium0713\.github\.io">)홈페이지/g, "$1Homepage");
  }
  Deno.writeTextFileSync(`${site}/${page}`, html);
}
