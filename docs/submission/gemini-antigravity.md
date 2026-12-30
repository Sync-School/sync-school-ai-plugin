# Gemini CLI と Antigravity の一覧

## Antigravity の Marketplace

- 載せるには `agy plugin validate` でエラーがないこと、`plugin.json`、`README.md`、ロゴがそろっていることを確かめてから、Antigravity の資料にあるフォームから申し込む（2026-12-29 に資料で確かめた。審査の基準は書かれていない）。
- 2026-12-30 に資料を読み直した。自分で上げる画面はなく、技術パートナー向けの申し込みのフォームから申し込む形のままだった。審査の期間も書かれていない。
- 今の状態: リポジトリは公開済み。`agy plugin validate https://github.com/Sync-School/sync-school-ai-plugin` はエラーなしで通る（警告3件。`.mcp.json` と `mcp.json` と ルートの `plugin.json` は Antigravity では読まれないという内容で、ほかの AI 向けのファイルなので直さない）。
- 申し込みのフォームは運営チームが送る。

## Gemini CLI の拡張の一覧

- 一覧（geminicli.com/extensions）は、公開リポジトリを毎日読み取って自動で載せる。申し込みの手続きはない（2026-12-30 に資料「Release extensions」で確かめた）。
- 条件は公開の GitHub リポジトリであること、ルートに `gemini-extension.json` があること、リポジトリの About に `gemini-cli-extension` のトピックを付けること。
- 今の状態: 公開と `gemini-extension.json` は済み。Gemini CLI はサポートが終わったようなので、トピックは付けない。`gemini-extension.json` は、すでに入れた人のために残す。
- Gemini CLI は2026年6月18日に Antigravity CLI に置き換わったと資料に出ている（2026-12-29 に確かめた）。Gemini CLI はまだ入れられる。

## 動作の確認

| 日付 | AI | 確かめたこと |
| --- | --- | --- |
| 2026-12-30 | Gemini CLI 0.68.0 | `gemini extensions install https://github.com/Sync-School/sync-school-ai-plugin` で入り、MCP サーバ1つとスキル5つが読み込まれた。会話と MCP の接続は Gemini へのログインが要るので、まだ |
| 2026-12-30 | Antigravity CLI 1.6.4 | `agy plugin install https://github.com/Sync-School/sync-school-ai-plugin` で入り、スキル5つと MCP サーバ1つが入った。紹介文を頼むと event-description のスキルが使われ、料金や対象年齢を聞き返した。`/plugin` の Sign in で本番の MCP にログインし、`search_tenants` と `list_my_roles` で学校祭と役職を読めた。審査用のアカウントでつなぎ直し、学校祭ID 1 で役職とお化け屋敷の紹介文を読めた。紹介文を書き換える依頼では、書き込む前に今の値と変えたあとの値を示して返事を待った。返事のあとの `update_event` は、Antigravity の権限の確認（headless では出せない）で止まり、書き込まれなかった。読み出しのツールは確認なしで呼ばれた |
| — | Gemini Enterprise | 使える Workspace がないので試していない |

## 記録

| 日付 | 何をしたか |
| --- | --- |
| 2026-12-29 | 両方の資料を読み、上の手続きを確かめた |
| 2026-12-30 | 資料を読み直し、Gemini CLI と Antigravity CLI に公開リポジトリから入れて確かめた。Gemini CLI はサポートが終わったようなので、一覧には載せないことにした |
