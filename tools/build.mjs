// node tools/build.mjs
// guide-src.mjs・pages-src.mjs から：/guide/<slug>/・/guide/・/engineer/ /consultant/ /bilingual/・/en/・LPの記事一覧・sitemap.xml・robots.txt・llms.txt を作る。
// LP（index.html）は手書き。記事一覧は <!-- guide-list:start/end --> の間だけ書き換える。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { articles, CATS, UPDATED } from './guide-src.mjs';
import { rolePages, consultSteps, PAGES_UPDATED } from './pages-src.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://n1.agent-best.net';
const CAL = 'https://calendly.com/r_matsuoka';
// Calendly のリンクには utm を付ける（utm_source=n1／utm_medium=ページ／utm_content=置き場所）。
const cta = (medium, content) => `${CAL}?utm_source=n1&amp;utm_medium=${medium}&amp;utm_content=${content}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const dateOf = a => a.date || UPDATED;
const SITE_NAME = '外国籍エンジニア・ITコンサル（経験者）の転職相談';
// 記事ごとの画像（2026-12-26）：assets/guide-cover/<slug>.webp（content-expansion/tools/article-art で作る）。無い記事は画像なしの表示のまま
const coverOf = slug => fs.existsSync(path.join(ROOT, 'assets', 'guide-cover', slug + '.webp')) ? `/assets/guide-cover/${slug}.webp` : null;

// LPの <style> から :root〜テーマ変数とヘッダー・フッター周りをそのまま流用する
const lp = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const lpCss = lp.match(/<style>([\s\S]*?)<\/style>/)[1];

// 全サイト共通のフッター一覧（site-network/apply.mjs が後で置き換える）
const m = lp.match(/<!-- ab-network:start -->([\s\S]*?)<!-- ab-network:end -->/);
const network = m ? m[1] : '';

const articleCss = `
  .art{max-width:760px;margin:0 auto;padding:48px 24px 72px}
  @media (max-width:520px){.art{padding:36px 16px 56px}}
  .crumb{font-size:.8rem;color:var(--ink-faint);margin-bottom:18px}
  .crumb a{color:var(--ink-soft);text-decoration:underline;text-underline-offset:3px}
  .art .cat{font-size:.78rem;font-weight:800;color:var(--warm);letter-spacing:.06em}
  .art h1{font-size:clamp(1.5rem,4vw,2.1rem);line-height:1.45;font-weight:900;margin:10px 0 12px;letter-spacing:-.01em;text-wrap:balance}
  .art .meta{font-size:.8rem;color:var(--ink-faint)}
  .art .cover{width:100%;height:auto;aspect-ratio:1200/630;border-radius:10px;display:block;margin:22px 0 0;border:1px solid var(--line)}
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
  /* 職種ページ */
  .dir{list-style:none;padding:0;margin:0 0 8px;display:grid;gap:10px}
  .art .dir li{margin:0;padding:14px 18px;background:var(--surface);border:1px solid var(--line);border-radius:8px}
  .dir li b{display:block;font-size:.98rem;color:var(--ink)}
  .dir li span{display:block;font-size:.9rem;color:var(--ink-soft);line-height:1.75;margin-top:2px}
  .art ol.steps{list-style:none;padding:0;counter-reset:s}
  .art ol.steps li{position:relative;padding:0 0 14px 44px;counter-increment:s}
  .art ol.steps li::before{content:counter(s);position:absolute;left:0;top:2px;width:28px;height:28px;border-radius:50%;background:var(--accent-tint);color:var(--accent-ink);font-weight:900;font-size:.85rem;display:grid;place-items:center}
  .art ol.steps li b{display:block;color:var(--ink)}
  /* 記事の求人カード（jobsite の data/n1-jobs.json を閲覧時に読む） */
  .njobs{margin:40px 0 0}
  .njobs[hidden]{display:none}
  .art .njobs h2{margin:0 0 6px}
  .art .njobs .lead{font-size:.86rem;color:var(--ink-faint);margin:0 0 14px}
  .njobs ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
  .art .njobs li{margin:0}
  .art .njobs li a{display:block;padding:14px 18px;background:var(--surface);border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink);font-weight:400}
  .art .njobs li a:hover{border-color:var(--accent)}
  .njobs .co{display:block;font-size:.8rem;color:var(--ink-faint)}
  .njobs .ti{display:block;font-weight:800;font-size:.97rem;line-height:1.6;margin:2px 0 4px}
  .njobs .mt{display:block;font-size:.84rem;color:var(--ink-soft)}
  .art .njobs .all{display:inline-block;margin-top:12px;font-size:.9rem}
  .jlink{margin:36px 0 0;padding:18px 22px;background:var(--surface);border:1px solid var(--line);border-radius:8px}
  .art .jlink p{margin:0;font-size:.92rem}
  .oth{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
  .art .oth a{text-decoration:none;font-size:.86rem;padding:8px 14px;border:1px solid var(--line-strong);border-radius:999px;color:var(--ink-soft)}
  .art .oth a:hover{border-color:var(--accent);color:var(--accent-ink)}
`;

// Calendly のクリックをページ・置き場所別に GA4 へ送る（data-cta が placement）
const clickJs = `<script>document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="calendly.com"]');if(a&&typeof window.gtag==='function'){window.gtag('event','calendly_click',{placement:a.getAttribute('data-cta')||'unknown',page_path:location.pathname});}});</script>`;

const roleNav = rolePages.map(p => `<a href="/${p.key}/">${esc(p.navName)}</a>`).join('\n      ');

const head = ({ title, desc, url, jsonld, ogType = 'article', medium, image }) => `<!DOCTYPE html>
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
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="株式会社エージェントベスト">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${image || ORIGIN + '/ogp.png'}">
<meta name="twitter:card" content="summary_large_image">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1XXMP8Y1B4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-1XXMP8Y1B4');</script>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>${lpCss}${articleCss}</style>
</head>
<body>
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="/" aria-label="エージェントベスト｜${SITE_NAME}">
      <img class="brand-logo brand-logo-light" src="/logo.png" alt="株式会社エージェントベスト" width="508" height="120"><img class="brand-logo brand-logo-dark" src="/logo-white.png" alt="" aria-hidden="true" width="508" height="120"><span class="brand-sub"><small>EXPERIENCED ONLY</small></span>
    </a>
    <nav class="nav-links">
      <a href="/">サービスについて</a>
      ${roleNav}
      <a href="/guide/">転職ガイド</a>
      <a class="nav-en" href="/en/" hreflang="en" lang="en">English</a>
      <a href="${cta(medium, 'header')}" data-cta="${medium}-header" target="_blank" rel="noopener" class="btn btn-primary">無料で相談する</a>
    </nav>
  </div>
</header>
`;

const foot = (medium, label) => `
<footer class="ft">
  <div class="wrap">
    <nav class="ft-links">
      <a href="/">${SITE_NAME}</a>
      ${roleNav}
      <a href="/guide/">転職ガイド</a>
      <a href="/en/" hreflang="en" lang="en">English</a>
      <a href="https://www.agent-best.net/" target="_blank" rel="noopener">エージェントベスト公式サイト &#8599;</a>
      <a href="${cta(medium, 'footer')}" data-cta="${medium}-footer" target="_blank" rel="noopener">無料で相談する &#8599;</a>
    </nav>
    <div class="ft-in">
      <p class="disc">※ 在留資格に関する記載は一般的な説明です。当社は行政書士ではないため、在留資格の申請の代行や、許可が出るかどうかの判断はしていません。<br>株式会社エージェントベスト　有料職業紹介事業 許可番号 13-ユ-316964<br>© AGENTBEST. 日本で働いた経験のある外国籍のエンジニア・ITコンサルの転職支援。</p>
    </div>
  <!-- ab-network:start -->${network}<!-- ab-network:end --></div>
</footer>
${clickJs}
<!-- ab-chat:start --><script src="/ab-chat.js" defer data-ab-chat data-site="n1" data-mode="seeker" data-label="${label}"></script><!-- ab-chat:end -->
</body>
</html>
`;

const org = { '@type': 'EmploymentAgency', '@id': 'https://www.agent-best.net/#organization', name: '株式会社エージェントベスト', url: 'https://www.agent-best.net/' };
const visaNote = d => `<p class="note">※ この記事は、出入国在留管理庁が公表している制度をもとにした一般的な説明です（${d.replace(/-/g, '/')}時点）。制度は変わることがあり、個別のケースで在留資格が認められるかどうかは、<a href="https://www.moj.go.jp/isa/" target="_blank" rel="noopener">出入国在留管理庁</a>または行政書士にご確認ください。当社は在留資格の申請の代行は行っていません。</p>`;
// ---- 記事の求人（2026-12-20）----
// jobsite（jobs.agent-best.net）の tools/n1-jobs.js が毎週作る data/n1-jobs.json を閲覧時に読み、本文のあと・相談ボックスの前に4枚出す。
// 選び方は求人票の本文の文言だけ（外国籍の応募・ビジネスレベルの日本語の記載）。当社が外国籍可・在留資格を保証する書き方にしない。
// 在留資格の記事（cat='visa'）はビザの保証のように読まれないよう、カードを出さず求人一覧へのリンクだけ。
const JOBS = 'https://jobs.agent-best.net';
const JOBS_DATA = 'https://agentbest.github.io/jobsite/data/n1-jobs.json';   // Vercel（jobs-front）の転送量を使わないよう Pages を直接読む
const jobArea = a => a.cat === 'experienced' && ['it-consultant', 'pm-pmo', 'case-interview'].includes(a.slug) ? 'consultant'
  : a.slug === 'bilingual-roles' ? 'bilingual' : 'engineer';
const JOB_ALL = { engineer: '/jobs/engineer/', consultant: '/jobs/it-consultant/', bilingual: '/' };
const jobsUtm = (medium, content) => `utm_source=n1&amp;utm_medium=${medium}&amp;utm_content=${content}`;
const jobsBox = a => {
  if (a.cat === 'visa') return `  <div class="jlink"><p><a href="${JOBS}/?${jobsUtm('guide-jobs-link', a.slug)}" data-jobs="guide-visa-link" target="_blank" rel="noopener">エージェントベストジョブ転職で求人を探す →</a></p></div>`;
  const area = jobArea(a);
  return `  <section class="njobs" hidden data-area="${area}" data-slug="${a.slug}">
    <h2>外国籍の方の応募について記載のある求人</h2>
    <p class="lead">求人票に、外国籍の方の応募や日本語の条件（ビジネスレベル・N1など）についての記載がある求人です。応募の条件は求人ごとに異なります。</p>
    <ul></ul>
    <a class="all" href="${JOBS}${JOB_ALL[area]}?${jobsUtm('guide-jobs-all', a.slug)}" data-jobs="guide-jobs-all" target="_blank" rel="noopener">ほかの求人を見る →</a>
  </section>`;
};
// 記事ごとに開始位置をずらして4件（同じ求人ばかり並ばないように）。読めなければ枠ごと出さない
const jobsJs = `<script>(function(){var s=document.querySelector('.njobs');if(!s||!window.fetch)return;
fetch('${JOBS_DATA}').then(function(r){return r.ok?r.json():null}).then(function(d){var a=d&&d.c&&d.c[s.getAttribute('data-area')];if(!a||a.length<3)return;
var slug=s.getAttribute('data-slug'),h=0;for(var i=0;i<slug.length;i++)h=(h*31+slug.charCodeAt(i))%9973;
var e=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var html='';for(var k=0;k<Math.min(4,a.length);k++){var j=a[(h+k)%a.length];
html+='<li><a href="${JOBS}/job/'+encodeURIComponent(j[0])+'/?utm_source=n1&amp;utm_medium=guide-jobs&amp;utm_content='+encodeURIComponent(slug)+'" data-jobs="guide-jobs" data-job-id="'+e(j[0])+'" target="_blank" rel="noopener"><span class="co">'+e(j[1])+'</span><span class="ti">'+e(j[2])+'</span><span class="mt">'+e(j[3])+(j[4]?'　'+e(j[4]):'')+'</span></a></li>';}
s.querySelector('ul').innerHTML=html;s.hidden=false;}).catch(function(){});})();
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-jobs]');if(a&&typeof window.gtag==='function'){window.gtag('event','jobs_click',{placement:a.getAttribute('data-jobs'),job_id:a.getAttribute('data-job-id')||'',page_path:location.pathname});}});</script>`;

const ctaBox = (medium, h = SITE_NAME) => `  <div class="cta-box">
    <h2>${esc(h)}</h2>
    <p>エージェントベストは、日本で働いた経験のある外国籍のエンジニア・ITコンサル・PMの方に、日本人の候補者と同じ求人を同じ基準でご紹介しています。経験を正当に評価する会社か、外国籍の方の採用経験や在留資格の手続きへの協力を、応募の前に企業へ確認します。面談は日本語・オンライン、費用はかかりません。</p>
    <a class="btn btn-primary" href="${cta(medium, 'cta-box')}" data-cta="${medium}-cta-box" target="_blank" rel="noopener">無料で相談する →</a>
  </div>`;

// ---- 記事ページ ----
for (const a of articles) {
  const url = `${ORIGIN}/guide/${a.slug}/`;
  const d = dateOf(a);
  const cover = coverOf(a.slug);
  const image = cover ? ORIGIN + cover : `${ORIGIN}/ogp.png`;
  const related = articles.filter(x => x.slug !== a.slug && x.cat === a.cat).slice(0, 4)
    .concat(articles.filter(x => x.cat !== a.cat).slice(0, 2));
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: a.title, description: a.desc, inLanguage: 'ja', datePublished: a.published || UPDATED, dateModified: d,
      mainEntityOfPage: url, author: org, publisher: org, image },
    { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: a.title, acceptedAnswer: { '@type': 'Answer', text: strip(a.answer) } }] },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: '転職ガイド', item: `${ORIGIN}/guide/` },
      { '@type': 'ListItem', position: 3, name: a.title, item: url } ] },
  ] };
  const html = head({ title: `${a.title}｜外国籍エンジニア・ITコンサルの転職ガイド｜エージェントベスト`, desc: a.desc, url, jsonld, medium: 'guide', image }) + `
<main class="art">
  <p class="crumb"><a href="/">トップ</a> › <a href="/guide/">転職ガイド</a></p>
  <span class="cat">${esc(CATS[a.cat])}</span>
  <h1>${esc(a.title)}</h1>
  <p class="meta">更新日 <time datetime="${d}">${d.replace(/-/g, '/')}</time>　株式会社エージェントベスト</p>
${cover ? `  <img class="cover" src="${cover}" alt="" width="1200" height="630" decoding="async" fetchpriority="high">\n` : ''}  <div class="answer"><span class="lbl">結論</span><p>${a.answer}</p></div>
${a.body}
${a.cat === 'visa' ? visaNote(d) : ''}
${jobsBox(a)}
${ctaBox('guide')}
  <div class="rel">
    <h2>あわせて読みたい</h2>
    <ul>${related.map(r => `<li><a href="/guide/${r.slug}/">${esc(r.title)}</a></li>`).join('')}</ul>
  </div>
</main>
${jobsJs}
` + foot('guide', '外国籍経験者 ガイド');
  const dir = path.join(ROOT, 'guide', a.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---- 職種ページ（/engineer/ /consultant/ /bilingual/） ----
const bySlug = Object.fromEntries(articles.map(a => [a.slug, a]));
for (const p of rolePages) {
  const url = `${ORIGIN}/${p.key}/`;
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: p.title, description: p.desc, inLanguage: 'ja', dateModified: PAGES_UPDATED,
      about: { '@id': `${url}#service` }, publisher: org },
    { '@type': 'Service', '@id': `${url}#service`, name: p.title.split('｜')[0], serviceType: '人材紹介（転職支援）', provider: org,
      areaServed: { '@type': 'Country', name: '日本' }, audience: { '@type': 'Audience', audienceType: p.audience }, url },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: p.title.split('｜')[0], item: url } ] },
  ] };
  const others = rolePages.filter(x => x.key !== p.key);
  const html = head({ title: `${p.title}｜エージェントベスト`, desc: p.desc, url, jsonld, ogType: 'website', medium: p.key }) + `
<main class="art">
  <p class="crumb"><a href="/">トップ</a> › ${esc(p.title.split('｜')[0])}</p>
  <span class="cat">TYPE ${p.type} — ${esc(p.label)}</span>
  <h1>${p.h1}</h1>
  <p class="meta">更新日 <time datetime="${PAGES_UPDATED}">${PAGES_UPDATED.replace(/-/g, '/')}</time>　株式会社エージェントベスト</p>
  <div class="answer"><span class="lbl">このページの対象</span><p>${p.intro}</p></div>
  <p style="margin-top:18px"><a class="btn btn-primary" style="color:var(--on-accent);text-decoration:none" href="${cta(p.key, 'top')}" data-cta="${p.key}-top" target="_blank" rel="noopener">無料で相談する →</a></p>
  <p style="font-size:.86rem">日本で働いた経験のある方（経験者）向けです。海外にお住まいの方、未経験の職種へのチェンジが中心の方は対象外です。</p>

  <h2>よくある転職先の方向</h2>
  <ul class="dir">${p.directions.map(([t, s]) => `<li><b>${esc(t)}</b><span>${esc(s)}</span></li>`).join('')}</ul>
${p.sections.map(([h, body]) => `
  <h2>${esc(h)}</h2>
${body}`).join('\n')}

  <h2>当社に相談するとどうなるか</h2>
  <ol class="steps">${consultSteps.map(([t, s]) => `<li><b>${esc(t)}</b>${s}</li>`).join('')}</ol>

${ctaBox(p.key)}
  <div class="rel">
    <h2>関連する転職ガイド</h2>
    <ul>${p.guides.map(s => bySlug[s]).filter(Boolean).map(r => `<li><a href="/guide/${r.slug}/">${esc(r.title)}</a></li>`).join('')}</ul>
  </div>
  <div class="rel">
    <h2>ほかのタイプの方へ</h2>
    <div class="oth">${others.map(o => `<a href="/${o.key}/">TYPE ${o.type}：${esc(o.title.split('｜')[0])}</a>`).join('')}</div>
  </div>
</main>
` + foot(p.key, `外国籍経験者 ${p.key}`);
  const dir = path.join(ROOT, p.key);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---- 英語の入口ページ（/en/）。英語はこの1枚だけ。記事は作らない ----
{
  const url = `${ORIGIN}/en/`;
  const title = 'Career consultation for experienced foreign engineers and IT consultants in Japan | AGENTBEST';
  const desc = 'AGENTBEST is a licensed recruitment agency in Japan. We introduce experienced foreign engineers, IT consultants and PMs living in Japan to the same jobs Japanese candidates apply for, judged by the same standards. Interviews and applications are in Japanese.';
  const jsonld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description: desc, inLanguage: 'en', dateModified: PAGES_UPDATED, publisher: org },
    { '@type': 'Service', name: 'Career consultation for experienced foreign engineers and IT consultants living in Japan', serviceType: 'Recruitment (job placement)', provider: org,
      areaServed: { '@type': 'Country', name: 'Japan' }, availableLanguage: 'ja',
      audience: { '@type': 'Audience', audienceType: 'Foreign engineers, IT consultants and PMs living in Japan with work experience in Japan and business-level Japanese (JLPT N1 or equivalent)' }, url },
  ] };
  const c = k => cta('en', k);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ja" href="${ORIGIN}/">
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">
<meta name="robots" content="index,follow">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AGENTBEST Inc.">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="ja_JP">
<meta property="og:image" content="${ORIGIN}/ogp.png">
<meta name="twitter:card" content="summary_large_image">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1XXMP8Y1B4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-1XXMP8Y1B4');</script>
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
<style>${lpCss}${articleCss}
  body{font-family:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,var(--sans);line-height:1.7}
  .art h1{text-wrap:balance}
</style>
</head>
<body>
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="/en/" aria-label="AGENTBEST">
      <img class="brand-logo brand-logo-light" src="/logo.png" alt="AGENTBEST Inc." width="508" height="120"><img class="brand-logo brand-logo-dark" src="/logo-white.png" alt="" aria-hidden="true" width="508" height="120"><span class="brand-sub"><small>EXPERIENCED ONLY</small></span>
    </a>
    <nav class="nav-links">
      <a class="nav-en" href="/" hreflang="ja" lang="ja">日本語</a>
      <a href="${c('header')}" data-cta="en-header" target="_blank" rel="noopener" class="btn btn-primary">Book a consultation</a>
    </nav>
  </div>
</header>
<main class="art">
  <span class="cat">FOR EXPERIENCED PROFESSIONALS LIVING IN JAPAN</span>
  <h1>Not a &ldquo;foreigners welcome&rdquo; slot. The same jobs as Japanese candidates, judged by the same standards.</h1>
  <p class="meta">Updated <time datetime="${PAGES_UPDATED}">${PAGES_UPDATED}</time> — AGENTBEST Inc.</p>
  <div class="answer"><span class="lbl">IN SHORT</span><p>AGENTBEST is a recruitment agency licensed in Japan. We help <b>foreign engineers, IT consultants and PMs who live in Japan, have work experience in Japan, and can work in Japanese</b> (JLPT N1 or equivalent &mdash; you can run meetings and write documents in Japanese). Before we introduce you to a company, we check that it will value your experience fairly. <b>Our consultations and all applications are in Japanese.</b> The service is free for job seekers.</p></div>

  <h2>Who this is for</h2>
  <ul>
    <li><b>Type A &mdash; Engineers:</b> 2+ years of development at a Japanese SES company or SIer, looking to move to product companies, SaaS or AI. (<a href="/engineer/" hreflang="ja">Japanese page</a>)</li>
    <li><b>Type B &mdash; IT consultants / PM / PMO:</b> experience in requirements definition, project management or PMO, looking to move to consulting firms or DX / PM roles at operating companies. (<a href="/consultant/" hreflang="ja">Japanese page</a>)</li>
    <li><b>Type C &mdash; Bilingual (Japanese + English, plus your native language):</b> looking for roles at global or foreign-affiliated companies, or as a bridge between Japan and overseas teams. (<a href="/bilingual/" hreflang="ja">Japanese page</a>)</li>
  </ul>

  <h2>What makes us different</h2>
  <ul>
    <li><b>The same jobs as Japanese candidates.</b> We are not a foreign-talent agency. We introduce you to the same openings we offer Japanese candidates, judged by the same standards.</li>
    <li><b>We check with the company before you apply</b>: (1) whether they have hired foreign nationals before, (2) whether they will cooperate with residence-status procedures, (3) what level of Japanese the job actually requires, and (4) when English or your native language is used in the job.</li>
    <li><b>Help with your Japanese r&eacute;sum&eacute; and interviews.</b> We draft improvements to your Japanese career history (shokumu-keirekisho) and tell you what interviewers tend to focus on.</li>
  </ul>

  <h2>Before you book</h2>
  <ul>
    <li><b>Consultations and applications are in Japanese.</b> Most of the jobs we handle are done in Japanese, so our conversation is also preparation for the selection process.</li>
    <li><b>You must live in Japan.</b> Our job-placement license covers placements within Japan, so we cannot help people whose base of living is overseas.</li>
    <li><b>This service is for experienced professionals.</b> If your main goal is to switch into a new field with no prior experience, we are probably not the right fit.</li>
    <li><b>Residence status (visa):</b> we only give general information. We are not administrative scriveners (gyoseishoshi), so <b>we do not apply for visas on your behalf</b> and cannot judge whether a permit will be granted. For individual cases, please consult the Immigration Services Agency of Japan or an administrative scrivener.</li>
  </ul>

  <div class="cta-box">
    <h2>Book a free consultation (in Japanese)</h2>
    <p>Online, about 30 minutes. Weekday evenings and weekends are available. You do not need to have decided to change jobs yet.</p>
    <a class="btn btn-primary" href="${c('cta-box')}" data-cta="en-cta-box" target="_blank" rel="noopener">Book a consultation &rarr;</a>
  </div>

  <p class="note">AGENTBEST Inc. &mdash; Fee-charging employment placement business license No. 13-ユ-316964 (Ministry of Health, Labour and Welfare). The Japanese version of this page, with articles on job changes and residence status, is at <a href="/" hreflang="ja" lang="ja">n1.agent-best.net</a>. We do not guarantee salaries or hiring results.</p>
</main>
<footer class="ft">
  <div class="wrap">
    <nav class="ft-links">
      <a href="/" hreflang="ja" lang="ja">日本語ページ</a>
      <a href="https://www.agent-best.net/" target="_blank" rel="noopener">AGENTBEST corporate site &#8599;</a>
      <a href="${c('footer')}" data-cta="en-footer" target="_blank" rel="noopener">Book a consultation &#8599;</a>
    </nav>
    <p class="disc">&copy; AGENTBEST Inc.</p>
  </div>
</footer>
${clickJs}
</body>
</html>
`;
  fs.mkdirSync(path.join(ROOT, 'en'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'en', 'index.html'), html);
}

// ---- 記事一覧（/guide/ と LP の両方で使う） ----
const listHtml = (h) => `<div class="gl">${Object.entries(CATS).map(([k, label]) => `
  <div><${h}>${esc(label)}</${h}><ul>${articles.filter(a => a.cat === k).map(a => `<li><a href="/guide/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul></div>`).join('')}
</div>`;

const lastMod = articles.map(dateOf).sort().at(-1);
const giJsonld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '外国籍エンジニア・ITコンサルの転職ガイド', url: `${ORIGIN}/guide/`, inLanguage: 'ja', publisher: org,
  hasPart: articles.map(a => ({ '@type': 'Article', headline: a.title, url: `${ORIGIN}/guide/${a.slug}/` })) };
fs.writeFileSync(path.join(ROOT, 'guide', 'index.html'), head({
  title: '外国籍エンジニア・ITコンサルの転職ガイド（日本で働いた経験のある方へ）｜エージェントベスト',
  desc: '日本で働いた経験のある外国籍のエンジニア・ITコンサル・PMの方の転職でよくある質問に、1つの記事で1つずつ答えています。経験の評価、職務経歴書、面接、在留資格と転職。',
  url: `${ORIGIN}/guide/`, jsonld: giJsonld, ogType: 'website', medium: 'guide',
}) + `
<main class="gi">
  <p class="crumb"><a href="/">トップ</a> › 転職ガイド</p>
  <h1>外国籍エンジニア・ITコンサルの転職ガイド</h1>
  <p class="intro">日本で働いた経験のある外国籍のエンジニア・ITコンサル・PMの方（N1または同等の日本語力）の転職で、よくいただく質問に答えています。在留資格についての記事は一般的な説明です。個別の判断は出入国在留管理庁や行政書士にご確認ください。</p>
  ${listHtml('h2')}
</main>
` + foot('guide', '外国籍経験者 ガイド'));

// ---- LP に記事一覧とフッター一覧を差し込む ----
let lpOut = lp.replace(/<!-- guide-list:start -->[\s\S]*?<!-- guide-list:end -->/, `<!-- guide-list:start -->${listHtml('h3')}<!-- guide-list:end -->`);
lpOut = lpOut.replace(/<!-- ab-network:start -->[\s\S]*?<!-- ab-network:end -->/, `<!-- ab-network:start -->${network}<!-- ab-network:end -->`);
fs.writeFileSync(path.join(ROOT, 'index.html'), lpOut);

// ---- sitemap / robots / llms.txt ----
const alt = `\n    <xhtml:link rel="alternate" hreflang="ja" href="${ORIGIN}/"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>\n  `;
const urls = [
  [`${ORIGIN}/`, PAGES_UPDATED, alt],
  [`${ORIGIN}/en/`, PAGES_UPDATED, alt],
  ...rolePages.map(p => [`${ORIGIN}/${p.key}/`, PAGES_UPDATED]),
  [`${ORIGIN}/guide/`, lastMod],
  ...articles.map(a => [`${ORIGIN}/guide/${a.slug}/`, dateOf(a)]),
];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(([u, d, x]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod>${x || ''}</url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# エージェントベスト｜${SITE_NAME}

> 株式会社エージェントベスト（有料職業紹介事業 許可番号 13-ユ-316964）は、日本で働いた経験のある外国籍のエンジニア・ITコンサルタント・PMの転職を支援しています。条件は、日本に住んでいることと、N1または同等の日本語力（日本語で会議・文書ができること）です。外国人材の紹介を専門にする会社ではなく、「外国籍OK」の枠ではなく日本人の候補者と同じ求人を同じ基準で紹介します。経験を正当に評価する会社かどうか、外国籍の方の採用経験・在留資格の手続きへの協力・求める日本語・英語や母語を使う場面を、応募の前に企業へ確認します。面談と応募は日本語・オンラインで、平日夜・土日も可能。求職者の費用は無料です。

- 対象（経験者向け）：A. 日本のSES・SIerで開発2年以上のエンジニア（→ 自社開発・SaaS・AI）／B. ITコンサル・PM/PMOの経験者（→ コンサルファーム・事業会社のDX/PM）／C. 日本語と英語（＋母語）で仕事ができる人（→ 外資・グローバル企業・海外拠点とのブリッジ役）。
- 対象外：海外に生活の拠点があり、日本に住む予定がない方。未経験の職種へのチェンジが中心の方。
- 在留資格は一般的な説明のみ。申請の代行はしていない（行政書士ではない）。

## サービス
- [${SITE_NAME}](${ORIGIN}/): 対象の方（A/B/C）、応募前に企業へ確認する4点、流れ、在留資格と転職の基本、よくある質問
${rolePages.map(p => `- [${p.title.split('｜')[0]}](${ORIGIN}/${p.key}/): ${p.desc}`).join('\n')}
- [English: Career consultation for experienced foreign engineers and IT consultants in Japan](${ORIGIN}/en/): 英語の入口ページ（1枚のみ）。面談と応募は日本語。

## 転職ガイド（1記事1問）
- [転職ガイドの一覧](${ORIGIN}/guide/): 全記事の一覧

${Object.entries(CATS).map(([k, label]) => `### ${label}\n` + articles.filter(a => a.cat === k).map(a => `- [${a.title}](${ORIGIN}/guide/${a.slug}/): ${strip(a.answer)}`).join('\n')).join('\n\n')}

## 運営会社
- [株式会社エージェントベスト](https://www.agent-best.net/)
`);

console.log(`built: ${articles.length} articles, ${rolePages.length} role pages, /en/, ${urls.length} urls`);
