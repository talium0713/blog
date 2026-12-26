// 글 앞부분에 image 를 적지 않아도, 글 안의 첫 이미지나 GIF를 첫 화면 목록에 넣습니다.
// 글에 이미지가 없으면 아무 그림도 넣지 않습니다.
const site = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site";
const home = `${site}/index.html`;
let html = Deno.readTextFileSync(home);
for (const li of html.match(/<li class="item (?:own|key)"[\s\S]*?<\/li>/g) ?? []) {
  const href = li.match(/class="row" href="([^"]+)"/)?.[1]?.replace(/^\.?\//, "");
  if (!href) continue;
  let post = "";
  try { post = Deno.readTextFileSync(`${site}/${href}`); } catch { continue; }
  const src = post.match(/<img[^>]*\ssrc="([^"]+)"/)?.[1];
  if (!src || src.startsWith("data:")) continue;
  const url = /^https?:/.test(src) ? src : new URL(src, `http://x/${href}`).pathname.slice(1);
  const pic = `<span class="pic"><img src="${url}" alt="" loading="lazy"></span>`;
  html = html.replace(li, () => li.replace('class="item ', 'class="item has-pic ').replace("</strong></a>", () => `</strong>${pic}</a>`));
  const top = html.match(new RegExp(`<div class="feature"><a href="[./]*${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`))?.[0];
  if (top) html = html.replace(top, () => top.replace('class="feature"', 'class="feature has-pic"') + pic);
}
Deno.writeTextFileSync(home, html);
