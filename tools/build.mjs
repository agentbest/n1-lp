// node tools/build.mjs
// guide-src.mjs から：/guide/<slug>/index.html・/guide/index.html・LPの記事一覧・sitemap.xml・robots.txt・llms.txt を作る。
// LP（index.html）は手書き。記事一覧は <!-- guide-list:start/end --> の間だけ書き換える。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { articles, CATS, UPDATED } from './guide-src.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://n1.agent-best.net';
const CTA = 'https://calendly.com/r_matsuoka';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// LPの <style> から :root〜テーマ変数とヘッダー・フッター周りをそのまま流用する
const lp = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const lpCss = lp.match(/<style>([\s\S]*?)<\/style>/)[1];

// 全サイト共通のフッター一覧（site-network/apply.mjs が後で置き換える。それまでは fde-lp の版を写す）
let network = '';
const m = lp.match(/<!-- ab-network:start -->([\s\S]*?)<!-- ab-network:end -->/);
if (m && m[1].trim()) network = m[1];
else {
  const fde = fs.readFileSync(path.resolve(ROOT, '../fde-lp/index.html'), 'utf8');
  network = (fde.match(/<!-- ab-network:start -->([\s\S]*?)<!-- ab-network:end -->/) || [, ''])[1];
}

const articleCss = `
  .art{max-width:760px;margin:0 auto;padding:48px 24px 72px}
  @media (max-width:520px){.art{padding:36px 16px 56px}}
  .crumb{font-size:.8rem;color:var(--ink-faint);margin-bottom:18px}
  .crumb a{color:var(--ink-soft);text-decoration:underline;text-underline-offset:3px}
  .art .cat{font-size:.78rem;font-weight:800;color:var(--warm);letter-spacing:.06em}
  .art h1{font-size:clamp(1.5rem,4vw,2.1rem);line-height:1.45;font-weight:900;margin:10px 0 12px;letter-spacing:-.01em;text-wrap:balance}
  .art .meta{font-size:.8rem;color:var(--ink-faint)}
  .answer{margin:28px 0 8px;padding:22px 24px;background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:8px;box-shadow:var(--shadow)}
  .answer .lbl{display:block;font-size:.72rem;font-weight:800;letter-spacing:.1em;color:var(--accent-ink);margin-bottom:8px}
  .answer p{font-size:1rem;line-height:1.9}
  .art h2{font-size:1.25rem;font-weight:900;line-height:1.5;margin:44px 0 14px;padding-bottom:8px;border-bottom:1px solid var(--line)}
  .art p{margin:0 0 14px;color:var(--ink-soft);font-size:.98rem;line-height:1.95}
  .art p b,.art li b{color:var(--ink)}
  .art ul,.art ol{margin:0 0 16px;padding-left:1.4em;color:var(--ink-soft);font-size:.97rem;line-height:1.9}
  .art li{margin:0 0 8px}
  .art a{color:var(--accent-ink);font-weight:700;text-decoration:underline;text-underline-offset:3px}
  .art .note{margin-top:36px;font-size:.82rem;color:var(--ink-faint);line-height:1.8;padding:14px 18px;background:var(--surface-2);border-radius:6px}
  .cta-box{margin:40px 0 0;padding:28px 26px;border-radius:10px;background:var(--navy);color:var(--on-navy)}
  .cta-box h2{border:none;margin:0 0 10px;padding:0;font-size:1.15rem;color:var(--on-navy)}
  .cta-box p{color:var(--on-navy-soft);font-size:.92rem}
  .cta-box .btn{margin-top:8px;text-decoration:none}
  .art .cta-box a.btn-primary{color:var(--on-accent)}
  .rel{margin-top:44px}
  .rel h2{margin-top:0}
  .rel ul{list-style:none;padding:0}
  .rel li{border-bottom:1px solid var(--line);margin:0}
  .rel li a{display:block;padding:12px 2px;text-decoration:none;color:var(--ink)}
  .rel li a:hover{color:var(--accent-ink)}
  .gi{max-width:860px;margin:0 auto;padding:48px 24px 72px}
  .gi h1{font-size:clamp(1.6rem,4vw,2.3rem);font-weight:900;line-height:1.45;margin:8px 0 14px}
  .gi .intro{color:var(--ink-soft);margin-bottom:36px;max-width:42em}
`;

const head = ({ title, desc, url, jsonld }) => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="株式会社エージェントベスト">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${ORIGIN}/ogp.png">
<meta name="twitter:card" content="summary_large_image">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1XXMP8Y1B4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-1XXMP8Y1B4');</script>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>${lpCss}${articleCss}</style>
</head>
<body>
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="/" aria-label="エージェントベスト｜日本在住・日本語N1の外国籍の方の転職相談">
      <img class="brand-logo brand-logo-light" src="/logo.png" alt="株式会社エージェントベスト" width="508" height="120"><img class="brand-logo brand-logo-dark" src="/logo-white.png" alt="" aria-hidden="true" width="508" height="120"><span class="brand-sub"><small>JAPANESE N1</small></span>
    </a>
    <nav class="nav-links">
      <a href="/">サービスについて</a>
      <a href="/guide/">転職ガイド</a>
      <a href="${CTA}" target="_blank" rel="noopener" class="btn btn-primary">無料で相談する</a>
    </nav>
  </div>
</header>
`;

const foot = `
<footer class="ft">
  <div class="wrap">
    <nav class="ft-links">
      <a href="/">日本在住・日本語N1の外国籍の方の転職相談</a>
      <a href="/guide/">転職ガイド</a>
      <a href="https://www.agent-best.net/" target="_blank" rel="noopener">エージェントベスト公式サイト &#8599;</a>
      <a href="${CTA}" target="_blank" rel="noopener">無料で相談する &#8599;</a>
    </nav>
    <div class="ft-in">
      <p class="disc">株式会社エージェントベスト　有料職業紹介事業 許可番号 13-ユ-316964<br>© AGENTBEST. 日本在住・日本語N1の外国籍の方の転職支援。</p>
    </div>
  <!-- ab-network:start -->${network}<!-- ab-network:end --></div>
</footer>
<!-- ab-chat:start --><script src="/ab-chat.js" defer data-ab-chat data-site="n1" data-mode="seeker" data-label="外国籍N1 ガイド"></script><!-- ab-chat:end -->
</body>
</html>
`;

const org = { '@type': 'EmploymentAgency', '@id': 'https://www.agent-best.net/#organization', name: '株式会社エージェントベスト', url: 'https://www.agent-best.net/' };
const visaNote = `<p class="note">※ この記事は、出入国在留管理庁が公表している制度をもとにした一般的な説明です（${UPDATED.replace(/-/g, '/')}時点）。制度は変わることがあり、個別のケースで在留資格が認められるかどうかは、<a href="https://www.moj.go.jp/isa/" target="_blank" rel="noopener">出入国在留管理庁</a>または行政書士にご確認ください。当社は在留資格の申請の代行は行っていません。</p>`;

// ---- 記事ページ ----
for (const a of articles) {
  const url = `${ORIGIN}/guide/${a.slug}/`;
  const related = articles.filter(x => x.slug !== a.slug && x.cat === a.cat).slice(0, 4)
    .concat(articles.filter(x => x.cat !== a.cat).slice(0, 2));
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: a.title, description: a.desc, inLanguage: 'ja', datePublished: UPDATED, dateModified: UPDATED,
      mainEntityOfPage: url, author: org, publisher: org, image: `${ORIGIN}/ogp.png` },
    { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: a.title, acceptedAnswer: { '@type': 'Answer', text: strip(a.answer) } }] },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '日本在住・日本語N1の外国籍の方の転職相談', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: '転職ガイド', item: `${ORIGIN}/guide/` },
      { '@type': 'ListItem', position: 3, name: a.title, item: url } ] },
  ] };
  const html = head({ title: `${a.title}｜外国籍の方の転職ガイド｜エージェントベスト`, desc: a.desc, url, jsonld }) + `
<main class="art">
  <p class="crumb"><a href="/">トップ</a> › <a href="/guide/">転職ガイド</a></p>
  <span class="cat">${esc(CATS[a.cat])}</span>
  <h1>${esc(a.title)}</h1>
  <p class="meta">更新日 <time datetime="${UPDATED}">${UPDATED.replace(/-/g, '/')}</time>　株式会社エージェントベスト</p>
  <div class="answer"><span class="lbl">結論</span><p>${a.answer}</p></div>
${a.body}
${a.cat === 'visa' ? visaNote : ''}
  <div class="cta-box">
    <h2>日本在住・日本語N1の外国籍の方の転職相談</h2>
    <p>エージェントベストは、ITエンジニア・PM・ITコンサルタント・法人営業の求人を、日本人の候補者と同じ基準でご紹介しています。応募の前に、外国籍の方の採用経験や在留資格の手続きへの協力を企業に確認します。面談は日本語・オンライン、費用はかかりません。</p>
    <a class="btn btn-primary" href="${CTA}" target="_blank" rel="noopener">無料で相談する →</a>
  </div>
  <div class="rel">
    <h2>あわせて読みたい</h2>
    <ul>${related.map(r => `<li><a href="/guide/${r.slug}/">${esc(r.title)}</a></li>`).join('')}</ul>
  </div>
</main>
` + foot;
  const dir = path.join(ROOT, 'guide', a.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---- 記事一覧（/guide/ と LP の両方で使う） ----
const listHtml = (h) => `<div class="gl">${Object.entries(CATS).map(([k, label]) => `
  <div><${h}>${esc(label)}</${h}><ul>${articles.filter(a => a.cat === k).map(a => `<li><a href="/guide/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul></div>`).join('')}
</div>`;

const giJsonld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '外国籍の方の転職ガイド', url: `${ORIGIN}/guide/`, inLanguage: 'ja', publisher: org,
  hasPart: articles.map(a => ({ '@type': 'Article', headline: a.title, url: `${ORIGIN}/guide/${a.slug}/` })) };
fs.writeFileSync(path.join(ROOT, 'guide', 'index.html'), head({
  title: '外国籍の方の転職ガイド（日本在住・日本語N1）｜エージェントベスト',
  desc: '日本に住み、日本語N1を持つ外国籍の方の転職でよくある質問に、1つの記事で1つずつ答えています。在留資格と転職、職務経歴書、面接、会社の選び方。',
  url: `${ORIGIN}/guide/`, jsonld: giJsonld,
}) + `
<main class="gi">
  <p class="crumb"><a href="/">トップ</a> › 転職ガイド</p>
  <h1>外国籍の方の転職ガイド</h1>
  <p class="intro">日本に住み、日本語N1（またはN1相当）を持つ外国籍の方の転職で、よくいただく質問に答えています。在留資格についての記事は一般的な説明です。個別の判断は出入国在留管理庁や行政書士にご確認ください。</p>
  ${listHtml('h2')}
</main>
` + foot);

// ---- LP に記事一覧とフッター一覧を差し込む ----
let lpOut = lp.replace(/<!-- guide-list:start -->[\s\S]*?<!-- guide-list:end -->/, `<!-- guide-list:start -->${listHtml('h3')}<!-- guide-list:end -->`);
lpOut = lpOut.replace(/<!-- ab-network:start -->[\s\S]*?<!-- ab-network:end -->/, `<!-- ab-network:start -->${network}<!-- ab-network:end -->`);
fs.writeFileSync(path.join(ROOT, 'index.html'), lpOut);

// ---- sitemap / robots / llms.txt ----
const urls = [`${ORIGIN}/`, `${ORIGIN}/guide/`, ...articles.map(a => `${ORIGIN}/guide/${a.slug}/`)];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# エージェントベスト｜日本在住・日本語N1の外国籍の方の転職相談

> 株式会社エージェントベスト（有料職業紹介事業 許可番号 13-ユ-316964）は、日本に住み、日本語能力試験N1（またはN1相当の日本語力）を持つ外国籍の方の転職を支援しています。ITエンジニアを中心に、PM・PMO、ITコンサルタント、法人営業の求人を扱います。外国人材の紹介を専門にする会社ではなく、日本人の候補者と同じ求人を同じ基準で紹介します。応募の前に、外国籍の方の採用経験・在留資格の手続きへの協力・求める日本語のレベルを企業に確認します。面談は日本語・オンラインで、平日夜・土日も可能。求職者の費用は無料です。

- 対象：日本にお住まいの外国籍の方（在留資格の種類は問わない）。日本の会社で働いた経験がある方が中心。
- 対象外：海外に生活の拠点があり、日本に住む予定がない方。海外の現地法人での採用の求人。
- 在留資格の申請代行はしていない（行政書士ではない）。

## サービス
- [日本在住・日本語N1の外国籍の方の転職相談](${ORIGIN}/): 対象の方、応募前に確認すること、職種、在留資格と転職の基本、流れ、よくある質問

## 転職ガイド（1記事1問）
${articles.map(a => `- [${a.title}](${ORIGIN}/guide/${a.slug}/): ${strip(a.answer)}`).join('\n')}

## 運営会社
- [株式会社エージェントベスト](https://www.agent-best.net/)
`);

console.log(`built: ${articles.length} articles, ${urls.length} urls`);
