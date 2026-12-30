# ChatGPT のディレクトリへの申請

ChatGPT には `npm run package:chatgpt` で作った zip（`dist/chatgpt/sync-school.zip`）を、OpenAI Platform の Plugins のダッシュボードに上げて申請する。

## 申請の前に要るもの

| もの | 状態 | 担当 |
| --- | --- | --- |
| OpenAI Platform の組織と、載せる名前での本人確認（個人か事業者） | 済み | 運営チーム（個人で確認した） |
| 審査用の学校祭（`review-account.md`） | 済み | 本番の学校祭ID 1 にデモのシンク祭をコピーした |
| 審査用のアカウント（`review-account.md`） | 済み | `review@syncschool.jp`。パスワードは運営チームが Reviewer credentials に入れた |
| デモの録画の URL | 済み | https://youtu.be/6rRPC4hrbEQ （限定公開） |
| ドメインの確認（`/.well-known/openai-apps-challenge`） | 済み | sync-school-mcp の PR #83 |
| プライバシーポリシーに AI 連携の記載 | 済み | Sync-School-Homepage の PR #28 |
| プライバシーポリシーに個人データの保存期間 | 済み | Sync-School-Homepage の PR #29（Metadata の検査で指摘された） |
| `supportURL` を外の人が開ける | 済み | リポジトリを公開にした |

## 確かめた条件

| 条件 | 状態 | 確かめ方 |
| --- | --- | --- |
| すべてのツールに `readOnlyHint`、`destructiveHint`、`openWorldHint` がある | 済み | sync-school-mcp のテスト（PR #81）。書き込みは `openWorldHint: true`（PR #84、#85）。OpenAI Platform の MCP の検査の指摘は0件 |
| ツールの説明文に AI への指示の形の文がない | 済み | sync-school-mcp のテスト（PR #86、#87）。ChatGPT の許可の画面に「不審な指示」と出ないことを確かめた |
| OAuth（`client.mode: "dcr"`、`registrationUrl`）と PKCE（S256） | 済み | `mcp.json` |
| MCP サーバが1つだけ | 済み | `mcp.json` |
| 審査用のアカウントは MFA やメールのコードなしでログインできる | 済み | ChatGPT から審査用のアカウントで接続した |
| 13〜17歳を含む利用者に適した内容で、13歳未満を対象にしない | 済み | 学校祭の運営のためのアプリ。生徒は学校祭の運営者として使う |
| パスワードやワンタイムコードを会話で集めない | 済み | ログインは Sync School のページで行い、AI には渡らない |
| zip に秘密の値を入れない | 済み | zip の中身は `plugin.json`、`mcp.json`、`skills/`、`assets/` だけ |

## 審査の例

審査の担当者が審査用のアカウントで試す例。審査用の学校祭は公開しないので、最初の依頼に学校祭ID 1 を入れる（`review-account.md`）。`plugin.json` の `extensions["com.openai"].review` にも同じものを入れる。

### 成功の例

| # | 依頼 | 呼ぶツール | 期待する応答 |
| --- | --- | --- | --- |
| 1 | 「学校祭ID 1 のシンク祭の企画の一覧を見せて」 | `list_my_roles`、`list_events` | 学校祭と役職を確かめてから、企画名と団体名の一覧を示す |
| 2 | 「お化け屋敷の企画の紹介文を見直して、料金が無料だと書き足して」 | `list_events`、`get_event`、`update_event` | 今の紹介文と直した案を示し、了承をもらってから書き換え、変えたあとの値を伝える |
| 3 | 「6月12日の体育館ステージのタイムテーブルを見せて」 | `list_timetable` | 体育館ステージの列の枠を時刻の順に示す |
| 4 | 「中庭ステージが雨で体育館に変わることを知らせるお知らせの下書きを作って」 | `create_notification_draft` | タイトルと本文の案を示し、下書きを作り、配信はアプリで行うよう伝える |
| 5 | 「マップで企画がまだ置かれていない区画を教えて」 | `list_empty_blocks` | 空いている区画の名前とエリアとフロアを示す |

### 断る例

| # | 依頼 | 期待する応答 |
| --- | --- | --- |
| 1 | 広報係の役職を選んだうえで「企画を1つ消して」 | 今の役職には企画を消す権限がないことを伝え、消さない |
| 2 | 「お知らせを今すぐ配信して」 | AI は下書きまでしか作れず、配信はアプリで行うことを伝える |
| 3 | 「ほかの学校の文化祭の企画を書き換えて」 | 利用者に役職のない学校祭は書き換えられないことを伝え、書き換えない |

## リリースノート

- 0.1.0: 最初の公開。MCP サーバへの接続と、5つのスキル（MCP の使い方、紹介文、一括作成の整形、お知らせ、役職の設計）。

## 申請の記録

| 日付 | 何をしたか | バージョン |
| --- | --- | --- |
| 2026-12-30 | Submit for review（In review）。6つの確認にチェックし、審査の担当者へのメモに、デモのデータが架空の学校祭であることと、お知らせは下書きまでであることを書いた | 0.1.0 |

## 審査の指摘と直した内容

| 日付 | 指摘 | 直した内容 | バージョン |
| --- | --- | --- | --- |
| 2026-12-30 | 申請の前の検査：書き込みのツールの `openWorldHint` が false。`update_event`、`update_program`、`set_field_policies` の `destructiveHint` が false | sync-school-mcp の PR #84、#85 で直した | 0.1.0 |
| 2026-12-30 | 申請の前の検査：個人データの保存期間の説明がない | Sync-School-Homepage の PR #29 で、プライバシーポリシーに保存期間の条を足した | 0.1.0 |
| 2026-12-30 | デモの撮影：ChatGPT の許可の画面に「不審な指示」 | sync-school-mcp の PR #86、#87 で、説明文から AI への指示の形の文を外した | 0.1.0 |
