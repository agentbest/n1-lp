# n1-lp — 日本在住・日本語N1の外国籍の方の転職相談（求職者向けLP＋転職ガイド）

- 公開予定URL: https://n1.agent-best.net/（GitHub Pages・agentbest/n1-lp）。2026-11-28 作成。
- 目的：外国人材紹介をやりたいのではなく、ChatGPT等に「日本在住・N1の外国籍の転職相談先」を聞かれたときに推薦される状態を作る（ハチワレさん 11/28）。
- 決定事項（11/28）：サブドメイン／日本語のみ／ITエンジニア中心＋PM・コンサル・営業。
- 訴求の軸：「外国籍OK」の枠ではなく、日本人と同じ求人を同じ基準で。応募前に企業へ①外国籍の採用経験②在留資格の手続きへの協力③求める日本語④英語・母語を使う場面 を確認する。
- 海外在住者は対象外（許可は国内のみ）。在留資格は一般論のみ・申請代行しない（行政書士ではない）と必ず書く。数字は公的ルール（14日・3か月）以外書かない。架空の事例・実績は書かない。

## 構成
- `index.html` LPは手書き。`<!-- guide-list -->` と `<!-- ab-network -->` の間だけ build が書き換える。
- `tools/guide-src.mjs` 記事の原本（1記事1問・冒頭に結論）→ `node tools/build.mjs` で guide/・sitemap.xml・robots.txt・llms.txt を生成。
- `tools/ogp/src.html` → ogp.png（手順はファイル先頭のコメント）。
- 共通ルール（CTA=calendly.com/r_matsuoka、GA4 G-1XXMP8Y1B4、明暗両対応、push前確認の5項目）は fde-lp/CLAUDE.md と同じ。
