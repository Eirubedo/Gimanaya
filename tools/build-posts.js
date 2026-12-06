// Generates static pages blog/<id>.html from blog-post.html so each post has
// its own <title>, description and Open Graph tags (needed by WhatsApp/LinkedIn).
// Usage (from repo root): node tools/build-posts.js
const fs = require("fs");
const path = require("path");

const SITE = "https://www.gimanaya.com";
const root = path.join(__dirname, "..");
const template = fs.readFileSync(path.join(root, "blog-post.html"), "utf8");

// Extract the articles dataset from the inline script
const start = template.indexOf("const articles = {");
const end = template.indexOf("// Controller/ Controller");
if (start < 0 || end < 0) throw new Error("Could not locate articles dataset");
const literal = template.slice(start + "const articles = ".length, end).trim().replace(/;\s*$/, "");
const articles = new Function("return " + literal)();

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plain = (s) => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

const outDir = path.join(root, "blog");
fs.mkdirSync(outDir, { recursive: true });

for (const [id, a] of Object.entries(articles)) {
  const desc0 = plain(a.content[0] || "");
  const desc = esc(desc0.length > 200 ? desc0.slice(0, 197) + "..." : desc0);
  const title = esc(a.title + " | Gimanaya");
  const url = `${SITE}/blog/${id}.html`;
  const img = `${SITE}/${a.image}`;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<base href="/">\n    <title>${title}</title>\n    <link rel="canonical" href="${url}" />`);
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`);
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(a.title)}$2`);
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`);
  html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${img}$2`);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`);
  html = html.replace("<head>", `<head>\n    <script>window.POST_ID = ${JSON.stringify(id)};</script>`);

  fs.writeFileSync(path.join(outDir, `${id}.html`), html);
  console.log("built blog/" + id + ".html");
}
