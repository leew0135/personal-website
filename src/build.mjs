// Builds dist/ from content/ + public/ + src/.  Run: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { parseBib, cleanLatex, formatAuthors } from './bib.mjs';
import { buildMap } from './map.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = (f) => path.join(ROOT, 'content', f);
const load = (f) => yaml.load(fs.readFileSync(C(f), 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nb = (s) => `<span class="nb">${esc(s)}</span>`;
const exists = (p) => fs.existsSync(path.join(ROOT, 'public', p));
const ext = (h) => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';

const site = load('site.yaml');
const projects = load('projects.yaml');
const research = load('research.yaml');
const cv = load('cv.yaml');
const beyond = load('beyond.yaml');
const geo = load('places.yaml');
const pubx = load('publications-extra.yaml');
const caseStudies = fs.readdirSync(path.join(ROOT, 'content')).filter((f) => /^case-.*\.yaml$/.test(f)).map(load);
const bib = parseBib(fs.readFileSync(C('publications.bib'), 'utf8'));

// ── helpers ───────────────────────────────────────────────
const eyebrow = (t) => `<p class="eyebrow">${esc(t)}</p>`;
const tags = (list = []) => list.length ? `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
const button = (l, cls = '') => `<a class="btn${l.primary ? ' btn-gold' : ''}${cls}" href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)}</a>`;
const media = (file, alt, dir = 'img/projects/') => {
  if (!file) return '';
  if (file.endsWith('.svg')) {
    const svg = fs.readFileSync(path.join(ROOT, 'public', dir, file), 'utf8');
    return svg.replace('<svg ', `<svg role="img" aria-label="${esc(alt)}" `);
  }
  const p = file.includes('/') ? file : dir + file;
  return `<img src="${esc(p)}" alt="${esc(alt)}" loading="lazy">`;
};

// ── Hero ──────────────────────────────────────────────────
const hasHero = exists('img/hero.jpg');
const portraitPath = site.portrait || 'img/portrait.jpg';
const hasPortrait = exists(portraitPath);
const words = site.name.split(/\s+/);
const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
const links = site.links.map((l) => `<a class="btn btn-ghost-dark" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('');

const hero = `
<section id="top" class="hero${hasHero ? ' has-photo' : ''}">
  <div class="hero-sky" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    <div class="portrait"><span${hasPortrait ? ' aria-hidden="true"' : ''}>${esc(initials)}</span>${hasPortrait ? `<img src="${esc(portraitPath)}" alt="Portrait of ${esc(site.name)}" onerror="this.previousElementSibling.removeAttribute('aria-hidden');this.remove()">` : ''}</div>
    ${eyebrow(site.hero.eyebrow)}
    <h1>${nb(site.name)}</h1>
    <p class="hero-sub">${site.hero.subtitle.map(nb).join(' <span aria-hidden="true">·</span> ')}</p>
    <p class="hero-line">${esc(site.hero.line)}</p>
    ${tags(site.hero.chips).replace('class="tags"', 'class="tags tags-hero"')}
    <div class="hero-actions hero-cta"><a class="btn btn-gold" href="${esc(site.resume_pdf)}" target="_blank" rel="noopener">Download résumé (PDF)</a><a class="btn btn-ghost-dark" href="#projects">View projects ↓</a></div>
    <div class="hero-actions hero-links">${links}</div>
  </div>
  <div class="stats"><div class="wrap stats-grid">
    ${site.stats.map((s) => `<div class="stat reveal"><span class="stat-n">${esc(s.n)}</span><span class="stat-l nb">${esc(s.label)}</span></div>`).join('')}
  </div></div>
</section>`;

// ── About ─────────────────────────────────────────────────
const about = `
<section id="about" class="section wrap">
  ${eyebrow('About')}
  <h2 class="reveal">${esc(site.about.heading)}</h2>
  <div class="two-col reveal">${site.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</section>`;

// ── Projects ──────────────────────────────────────────────
const projRow = (p, i) => `
  <article class="card proj-row${i % 2 ? ' flip' : ''}${p.featured ? ' featured' : ''} reveal" aria-labelledby="proj-${i}">
    <figure class="proj-media">
      <div class="proj-figure" id="proj-fig-${i}">${media(p.image, p.image_alt)}</div>
      ${p.caption || p.zoom ? `<figcaption>${p.caption ? esc(p.caption) : ''}${p.zoom ? `<button type="button" class="zoom-btn" data-fig="proj-fig-${i}">Enlarge figure</button>` : ''}</figcaption>` : ''}
    </figure>
    <div class="proj-body">
      <div class="proj-head">
        <p class="kind"><span class="proj-num">${esc(p.number || String(i + 1).padStart(2, '0'))}</span> · ${esc(p.category)}</p>
        ${p.featured ? '<span class="badge badge-gold">Featured</span>' : ''}
      </div>
      <h3 id="proj-${i}">${esc(p.title)}</h3>
      <p>${esc(p.text)}</p>
      ${tags(p.tags)}
      ${p.approach?.length ? `<details class="approach"><summary>Analysis approach</summary><ol>${p.approach.map((a) => `<li>${esc(a)}</li>`).join('')}</ol></details>` : ''}
      ${p.links?.length ? `<div class="actions">${p.links.map((l) => button(l)).join('')}</div>` : ''}
    </div>
  </article>`;
const projectsHtml = `
<section id="projects" class="section wrap">
  ${eyebrow('Projects')}
  <h2 class="reveal">Selected Projects</h2>
  <div class="proj-list">${projects.map(projRow).join('')}</div>
  <dialog class="fig-dialog" aria-label="Enlarged figure"><div class="fig-dialog-body"></div><form method="dialog"><button class="btn btn-sm">Close</button></form></dialog>
</section>`;

// ── Research ──────────────────────────────────────────────
const researchHtml = `
<section id="research" class="band"><div class="section wrap">
  ${eyebrow('Research')}
  <h2 class="reveal">${esc(research.heading)}</h2>
  <div class="grid-2">${research.cards.map((r) => `
    <article class="card research reveal">
      <div class="research-media"><img src="${esc(r.image)}" alt="${esc(r.image_alt)}" loading="lazy"></div>
      <div class="research-body">
        <p class="kind">${esc(r.label)}</p>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.text)}</p>
        ${tags(r.tags)}
        <p class="meta">${esc(r.papers)}</p>
      </div>
    </article>`).join('')}
  </div>
</div></section>`;

// ── Publications ──────────────────────────────────────────
const abbrev = pubx.journal_abbrev || {};
const me = pubx.my_name;
const articles = bib.filter((e) => e.type === 'article')
  .map((e) => {
    const authors = formatAuthors(e.author);
    const journal = cleanLatex(e.journal);
    const x = (pubx.papers || {})[e.key] || {};
    return { key: e.key, title: cleanLatex(e.title), authors, journal, abbr: abbrev[journal] || journal,
      year: +e.year, volume: e.volume, pages: cleanLatex(e.pages || ''), doi: e.doi,
      first: authors[0] === me, method: !!x.method, thumb: x.thumb };
  })
  .sort((a, b) => b.year - a.year || (b.first - a.first));

const authorLine = (list) => list.map((a) => a === me ? `<strong class="me nb">${esc(a)}</strong>` : nb(a)).join(', ');
const pubRow = (p) => `
  <li class="pub reveal">
    <div class="pub-thumb">${p.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy">` : `<span class="thumb-text"><b>${esc(p.abbr)}</b>${p.year}</span>`}</div>
    <div class="pub-main">
      <p class="pub-title">${esc(p.title)}</p>
      <p class="pub-authors">${authorLine(p.authors)}</p>
      <p class="pub-venue"><span class="pub-year">${p.year}</span> · <em class="nb">${esc(p.journal)}</em>${p.volume ? ` <span class="nb">${esc(p.volume)},</span>` : ''}${p.pages ? ` <span class="nb">${esc(p.pages)}</span>` : ''}</p>
    </div>
    <div class="pub-side">
      <div class="badges">${p.first ? '<span class="badge badge-line">First author</span>' : ''}${p.method ? '<span class="badge">Method</span>' : ''}</div>
      ${p.doi ? `<a class="btn btn-sm" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener" aria-label="DOI for ${esc(p.title)}">DOI</a>` : ''}
    </div>
  </li>`;
const prepRow = (p) => `
  <li class="pub pub-prep reveal">
    <div class="pub-thumb"><span class="thumb-text"><b>In prep.</b></span></div>
    <div class="pub-main">
      <p class="pub-title">${esc(p.title)}</p>
      <p class="pub-authors">${authorLine(String(p.authors).split(/,\s*/))}</p>
      ${p.note ? `<p class="pub-venue">${esc(p.note)}</p>` : ''}
    </div>
    <div class="pub-side"><div class="badges"><span class="badge">In preparation</span></div></div>
  </li>`;
const firstCount = articles.filter((p) => p.first).length;
const scholar = (site.links.find((l) => /scholar/i.test(l.label)) || site.links[0]).href;
const pubsHtml = `
<section id="publications" class="section wrap">
  ${eyebrow('Publications')}
  <h2 class="reveal">Peer-reviewed articles</h2>
  <p class="lede">${articles.length} articles, ${firstCount} as first author. Also on <a href="${esc(scholar)}" target="_blank" rel="noopener">Google Scholar</a>.</p>
  <p class="lede lede-note" id="method-papers">Papers tagged <span class="badge">Method</span> develop the solubility-distribution method behind the Solubility Distribution Toolkit.</p>
  <ul class="pubs">${articles.map(pubRow).join('')}</ul>
  ${(cv.in_preparation || []).length ? `<h3 class="sub-h">Manuscript in preparation</h3><ul class="pubs">${cv.in_preparation.map(prepRow).join('')}</ul>` : ''}
  <h3 class="sub-h">Conference presentations</h3>
  <ul class="talks">${cv.conferences.map((c) => `
    <li class="talk reveal">
      <span class="talk-date nb">${esc(c.date)}</span>
      <span class="talk-title">${esc(c.title)} <span class="talk-where nb">· ${esc(c.where)}</span></span>
      <span class="badge">${esc(c.kind)}</span>
      ${c.file ? `<a class="btn btn-sm btn-line" href="files/talks/${esc(c.file)}" target="_blank" rel="noopener">${esc(c.button || 'PDF')} (PDF)</a>` : '<span></span>'}
    </li>`).join('')}
  </ul>
</section>`;

// ── Experience ────────────────────────────────────────────
const expHtml = `
<section id="experience" class="section wrap">
  ${eyebrow('Experience')}
  <h2 class="reveal">${nb('Six countries,')} ${nb('seven institutions')}</h2>
  <p class="lede">Research and visiting appointments across Asia, Europe, and North America.</p>
  <figure class="map card reveal">
    <div class="map-scroll">${buildMap(geo)}</div>
    <div class="map-tip" role="tooltip" hidden></div>
    <figcaption>Hover, tap, or tab to a dot for details. Gold dots mark institutions and the gold line follows the appointments in time order; the orange dot is where I am based now. All positions are also listed below.</figcaption>
  </figure>
  <div class="grid-2 exp-grid">
    <div>
      <h3 class="sub-h">Positions</h3>
      <ol class="timeline">${cv.positions.map((j) => `
        <li class="reveal"><p class="tl-when">${nb(j.when)} · ${nb(j.where)}</p><p class="tl-org nb">${esc(j.org)}</p><p class="tl-role">${esc(j.role)}</p></li>`).join('')}
      </ol>
    </div>
    <div class="exp-side">
      <div class="reveal">
        <h3 class="sub-h">Education</h3>
        ${cv.education.map((e) => `<p class="edu"><strong class="nb">${esc(e.degree)}</strong> · ${nb(e.school)} · ${esc(e.year)}</p>`).join('')}
        <a class="text-link" href="${esc(site.cv_pdf)}" target="_blank" rel="noopener">Full academic CV (PDF) →</a>
      </div>
      <div class="reveal">
        <h3 class="sub-h">Data and modeling</h3>
        <ul class="skills skills-gold">${cv.skills_data.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="reveal">
        <h3 class="sub-h">Instruments</h3>
        <ul class="skills">${cv.skills_instruments.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
  <div class="extras">${cv.extras.map((g) => `
    <div class="reveal"><h3 class="extras-h">${esc(g.heading)}</h3><ul>${g.items.map((it) => `<li><span>${esc(it.name)}</span><span class="extras-when">${esc(it.when)}</span></li>`).join('')}</ul></div>`).join('')}
  </div>
</section>`;

// ── Beyond ────────────────────────────────────────────────
const beyondHtml = `
<section id="beyond" class="band"><div class="section wrap">
  ${eyebrow('Beyond research')}
  <div class="grid-4">${beyond.map((b) => `
    <div class="card small reveal"><h3>${esc(b.heading)}</h3><p>${esc(b.text)}</p>${b.link ? `<a class="text-link" href="${esc(b.link)}" target="_blank" rel="noopener">${esc(b.link_label || 'Open')} →</a>` : ''}</div>`).join('')}
  </div>
</div></section>`;

// ── Contact ───────────────────────────────────────────────
const contactHtml = `
<section id="contact" class="hero contact">
  <div class="hero-sky" aria-hidden="true"></div>
  <div class="wrap hero-inner">
    ${eyebrow('Contact')}
    <h2>Get in touch</h2>
    <p class="hero-sub"><a class="email" data-u="${esc(site.email_user)}" data-d="${esc(site.email_domain)}" href="#contact">${esc(site.email_user)} [at] ${esc(site.email_domain)}</a> <span aria-hidden="true">·</span> ${nb(site.location)}</p>
    <div class="hero-actions">${links}</div>
    <p class="foot">© ${new Date().getFullYear()} ${esc(site.name)} · Last updated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</p>
  </div>
</section>`;

// ── Page ──────────────────────────────────────────────────
const nav = [['about', 'About'], ['projects', 'Projects'], ['research', 'Research'], ['publications', 'Publications'], ['experience', 'Experience'], ['beyond', 'Beyond research'], ['contact', 'Contact']];
// base = '' for the home page, '../' for pages one folder down
const siteUrl = String(site.url || '').replace(/\/$/, '');
const pageHead = ({ title, description, base = '', type = 'website', urlPath = '/', ogImage = site.og_image, ogAlt = `${site.name} · Environmental Data Scientist` }) => `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${type}">${siteUrl ? `
<meta property="og:url" content="${esc(siteUrl + urlPath)}">
<link rel="canonical" href="${esc(siteUrl + urlPath)}">` : ''}${siteUrl && ogImage ? `
<meta property="og:image" content="${esc(siteUrl + '/' + ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<script>(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light')t='light';document.documentElement.dataset.theme=t;}catch(e){}document.documentElement.classList.add('js');})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}styles.css">
</head>`;
const pageNav = (base = '', skipTo = '#about') => `<body>
<a class="skip" href="${skipTo}">Skip to content</a>
<header class="nav">
  <div class="wrap nav-inner">
    <a class="brand nb" href="${base || ''}#top">${esc(site.name)}</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav-links" aria-label="Open menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <nav id="nav-links" aria-label="Sections"><ul>${nav.map(([id, l]) => `<li><a class="nb" href="${base}#${id}">${l}</a></li>`).join('')}</ul></nav>
    <button class="theme-btn" aria-label="Switch between light and dark mode">
      <svg class="i-sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <svg class="i-moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
    </button>
  </div>
</header>`;
const html = `${pageHead({ title: site.title_tag, description: site.description })}
${pageNav()}
<main>
${hero}
${about}
${projectsHtml}
${researchHtml}
${pubsHtml}
${expHtml}
${beyondHtml}
${contactHtml}
</main>
<script src="main.js" defer></script>
</body>
</html>
`;


// ── Case study pages (content/case-*.yaml → /projects/<slug>) ──
// inline markdown: **bold** and [text](url), applied after escaping
const md = (t) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, l, u) => `<a href="${u}"${ext(u.replace(/&amp;/g, '&'))}>${l}</a>`);
const caseFigure = (cs, key, base) => {
  const f = cs.figures[key];
  return `
      <figure class="cs-fig reveal" id="fig-${esc(key)}">
        <a class="cs-fig-img" href="${base}${esc(f.src)}" target="_blank" rel="noopener" aria-label="Open full-size ${esc(f.title)} in a new tab"><img src="${base}${esc(f.src)}" alt="${esc(f.alt)}" width="${f.width}" height="${f.height}" loading="lazy"></a>
        <figcaption>${md(f.caption)} <a class="cs-full" href="${base}${esc(f.src)}" target="_blank" rel="noopener">Full size ↗</a></figcaption>
      </figure>`;
};
const caseSection = (cs, s, base) => {
  let body = '';
  if (s.paragraphs) body += s.paragraphs.map((p) => `<p>${md(p)}</p>`).join('');
  if (s.facts) body += `<dl class="cs-facts">${s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  if (s.steps) body += `<ol class="cs-steps">${s.steps.map((t) => `<li>${md(t)}</li>`).join('')}</ol>`;
  if (s.bullets) body += `<ul class="cs-bullets">${s.bullets.map((t) => `<li>${md(t)}</li>`).join('')}</ul>`;
  if (s.findings) body += s.findings.map((f) => `<div class="cs-finding"><p>${md(f.text)}</p></div>${f.figure ? caseFigure(cs, f.figure, base) : ''}`).join('');
  return `
    <section id="${esc(s.id)}" class="cs-section reveal">
      <h2>${esc(s.heading)}</h2>
      ${body}
    </section>`;
};
const casePage = (cs) => {
  const base = '../';
  return `${pageHead({ title: `${cs.title} · ${site.name}`, description: cs.description, base, type: 'article', urlPath: `/projects/${cs.slug}`, ogImage: cs.og_image || site.og_image, ogAlt: `${cs.title} · case study by ${site.name}` })}
${pageNav(base, '#question')}
<main class="cs">
<section class="cs-hero">
  <div class="wrap cs-narrow">
    <p class="cs-back"><a href="${base}#projects">← Projects</a></p>
    ${eyebrow(cs.eyebrow)}
    <h1>${esc(cs.title)}</h1>
    <p class="cs-answer">${md(cs.answer)}</p>
    <div class="actions">${cs.links.map((l) => button(l)).join('')}</div>
  </div>
  <div class="wrap"><div class="cs-stats">${cs.stats.map((st) => `
    <div class="cs-stat"><span class="cs-stat-n">${esc(st.n)}</span><span class="cs-stat-l">${md(st.label)}</span></div>`).join('')}
  </div></div>
</section>
<div class="wrap cs-narrow">
  ${cs.sections.map((s) => caseSection(cs, s, base)).join('')}
  <section id="tools" class="cs-section reveal">
    <h2>Tools</h2>
    ${tags(cs.tools)}
    <div class="actions cs-end">${cs.links.map((l) => button(l)).join('')}</div>
    <p class="cs-source">${md(cs.source_note)}</p>
  </section>
</div>
</main>
<footer class="cs-foot"><div class="wrap">© ${new Date().getFullYear()} ${esc(site.name)} · <a href="${base}#contact">Contact</a></div></footer>
<script src="${base}main.js" defer></script>
</body>
</html>
`;
};

// ── Write dist/ ───────────────────────────────────────────
const DIST = path.join(ROOT, 'dist');
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'src', 'styles.css'), path.join(DIST, 'styles.css'));
fs.copyFileSync(path.join(ROOT, 'src', 'main.js'), path.join(DIST, 'main.js'));
fs.writeFileSync(path.join(DIST, 'index.html'), html);
fs.mkdirSync(path.join(DIST, 'projects'), { recursive: true });
for (const cs of caseStudies) fs.writeFileSync(path.join(DIST, 'projects', `${cs.slug}.html`), casePage(cs));
console.log(`Built dist/index.html · ${articles.length} articles · ${projects.length} projects · ${caseStudies.length} case studies`);
