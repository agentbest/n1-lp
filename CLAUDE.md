# n1-lp — 日本で働いた経験のある外国籍エンジニア・ITコンサルの転職相談（求職者向けLP＋職種ページ＋転職ガイド）

- 公開URL: https://n1.agent-best.net/（GitHub Pages・agentbest/n1-lp）。2026-11-28 作成、2026-12-12 に経験者向けへ組み替え（URLはそのまま）。
- 目的：ChatGPT等に「日本で働く外国籍のエンジニア・ITコンサルの転職相談先」を聞かれたときに推薦される状態を作る。
- 対象（経験者向け）：A. 日本のSES・SIerで開発2年以上のエンジニア／B. ITコンサル・PM/PMOの経験者／C. 日本語と英語（＋母語）で仕事ができる人。日本語は「N1または同等の日本語力（日本語で会議・文書ができる）」という条件の扱いで、見出しには出さない。
- 対象外：海外在住の方、未経験からの職種チェンジが中心の方（ページ上に「経験者向け」と明記している）。
- 訴求の軸：「外国籍OK」の枠ではなく、日本人と同じ求人を同じ基準で。経験を正当に評価する会社か、応募前に企業へ①外国籍の採用経験②在留資格の手続きへの協力③求める日本語④英語・母語を使う場面 を確認する。
- 在留資格は一般論のみ・申請代行しない（行政書士ではない）と必ず書く。数字は公的ルール（14日・3か月）以外書かない。架空の事例・実績・会社名は書かない。
- 本文・記事は日本語のみ。例外は英語の入口ページ `/en/` の1枚だけ（英語の記事は作らない）。

## 構成
- `index.html` LPは手書き。`<!-- guide-list -->` と `<!-- ab-network -->` の間だけ build が書き換える。LPの `<style>` は他の全ページに流用される（CSSを変えたら build を流す）。
- `tools/guide-src.mjs` 記事の原本（1記事1問・冒頭に結論）。記事ごとに `date`（更新日）・`published`（公開日）。カテゴリは `CATS` の順に一覧へ出る。
- `tools/pages-src.mjs` 職種ページ `/engineer/`（A）・`/consultant/`（B）・`/bilingual/`（C）の原本。
- 記事画像（2026-12-26）：`assets/guide-cover/<slug>.webp`（1200×630）を記事冒頭と og:image に使う（無い記事は画像なしのまま）。**新しい記事は公開前に画像を作る**：slug・title・カテゴリの JSON Lines を作り `py C:\Users\user\content-expansion\tools\article-art\batch.py <list.jsonl>`（site は `n1`、out は `assets/guide-cover/<slug>.webp`）→ `node tools/build.mjs`。
- `tools/build.mjs` → guide/・職種ページ・`/en/`（英語の本文は build.mjs の中）・sitemap.xml（ja⇔en の hreflang 付き）・robots.txt・llms.txt を生成。編集したら `node tools/build.mjs`。
- `tools/ogp/src.html` → ogp.png（手順はファイル先頭のコメント。ヘッドレスChromeは `--disable-gpu` を付けると画像が描かれないので付けない）。

## 計測
- Calendly のリンクは `?utm_source=n1&utm_medium=<lp|engineer|consultant|bilingual|guide|en>&utm_content=<置き場所>`。
- 記事の求人カード（2026-12-20）：`tools/build.mjs` の `jobsBox()`／`jobsJs`。jobsite（jobs.agent-best.net）の `tools/n1-jobs.js` が毎週作る `https://agentbest.github.io/jobsite/data/n1-jobs.json` を閲覧時に読み、本文のあと・相談ボックスの前に4枚（区分は `jobArea()`：it-consultant・pm-pmo・case-interview＝consultant／bilingual-roles＝bilingual／他＝engineer）。読めなければ枠ごと出ない。⚠ 在留資格の記事（cat='visa'）はビザの保証のように読まれないよう求人一覧へのリンクだけ。見出しは事実だけ（「外国籍の方の応募について記載のある求人」）で、当社が外国籍可を保証する書き方にしない。リンクは `utm_source=n1&utm_medium=guide-jobs|guide-jobs-all|guide-jobs-link&utm_content=<slug>`、クリックは GA4 `jobs_click`（placement＝`data-jobs`・job_id）。
- クリックは GA4 イベント `calendly_click`（placement = `data-cta`、例 `engineer-top`）。LINEは従来どおり `line_add_friend`。

## 共通ルール
CTA=calendly.com/r_matsuoka、GA4 G-1XXMP8Y1B4、明暗両対応、push前確認の5項目は fde-lp/CLAUDE.md と同じ。
