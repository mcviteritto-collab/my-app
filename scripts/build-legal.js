// Builds public web pages for the Privacy Policy and Terms of Service from src/data/legal.json,
// so the App Store links and the in-app pages always say the same thing.
// Usage: node scripts/build-legal.js   →   writes legal-site/privacy.html, terms.html, index.html
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const legal = JSON.parse(fs.readFileSync(path.join(root, 'src/data/legal.json'), 'utf8'));
const out = path.join(root, 'legal-site');
fs.mkdirSync(out, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const email = legal.supportEmail;
const fill = (s) =>
  esc(s).replaceAll(
    '{{SUPPORT_EMAIL}}',
    email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '[support email coming soon]'
  );

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Faith for Fitness</title>
<style>
  :root { --bg:#0A0A0A; --card:#161616; --text:#FFFFFF; --muted:#B3B3B3; --accent:#C6F432; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif; }
  main { max-width:760px; margin:0 auto; padding:32px 16px 64px; }
  h1 { font-size:30px; line-height:1.2; margin:0 0 4px; }
  .updated { color:var(--muted); margin:0 0 24px; }
  section { background:var(--card); border-radius:20px; padding:18px 20px; margin:16px 0; }
  h2 { font-size:18px; margin:0 0 8px; }
  p { margin:8px 0; color:var(--muted); }
  p.bullet { color:var(--text); }
  a { color:var(--accent); }
  nav { margin-bottom:24px; color:var(--muted); }
</style>
</head>
<body><main>
<nav><strong style="color:var(--accent)">Faith for Fitness</strong> · <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Service</a></nav>
${body}
</main></body></html>
`;

for (const key of ['privacy', 'terms']) {
  const d = legal[key];
  const sections = d.sections
    .map(
      (s) =>
        `<section><h2>${esc(s.heading)}</h2>${s.body
          .map((p) => `<p${p.startsWith('•') ? ' class="bullet"' : ''}>${fill(p)}</p>`)
          .join('')}</section>`
    )
    .join('\n');
  const html = page(
    d.title,
    `<h1>${esc(d.title)}</h1><p class="updated">Last updated ${esc(legal.updated)}</p><p>${fill(d.intro)}</p>\n${sections}`
  );
  fs.writeFileSync(path.join(out, `${key}.html`), html);
}
fs.writeFileSync(
  path.join(out, 'index.html'),
  page('Legal', '<h1>Faith for Fitness</h1><p>Read our <a href="privacy.html">Privacy Policy</a> and <a href="terms.html">Terms of Service</a>.</p>')
);
console.log(`Wrote ${out}\\privacy.html, terms.html, index.html${email ? '' : '  (support email still blank in legal.json)'}`);
