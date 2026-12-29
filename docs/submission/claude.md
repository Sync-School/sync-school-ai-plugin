# Claude のディレクトリへの申請

Claude には MCP サーバをコネクタとして、このリポジトリをプラグインとして、別々に申請する。申請は claude.ai の有料のプランのアカウントで、`claude.ai/directory/manage` から行う。

## コネクタの掲載の項目

| 項目 | 内容 |
| --- | --- |
| 名前 | Sync School |
| 一言の説明 | 学校祭の企画、タイムテーブル、マップ、お知らせを AI と一緒に作る |
| 説明 | Sync School は学校祭（文化祭、学園祭）の運営アプリです。接続すると、利用者本人のアカウントと役職の範囲で、企画の一覧と紹介文の見直し、企画の一括登録、タイムテーブルやマップの作成、お知らせの下書きを Claude に頼めます。書き込む前には内容を示して確かめ、お知らせの配信はアプリで行います。 |
| カテゴリ | 生産性（申請の画面の選択肢から選ぶ） |
| MCP サーバの URL | `https://mcp.syncschool.jp/mcp` |
| 資料の URL | https://github.com/Sync-School/sync-school-ai-plugin#readme |
| プライバシーポリシー | https://syncschool.jp/privacy |
| 問い合わせ先 | https://github.com/Sync-School/sync-school-ai-plugin/issues |
| アイコン | `assets/icon.png` |

## プラグインの掲載の項目

| 項目 | 内容 |
| --- | --- |
| リポジトリ | https://github.com/Sync-School/sync-school-ai-plugin （申請の前に公開にする） |
| プラグインのフォルダー | リポジトリのルート |
| 説明 | `.claude-plugin/plugin.json` の `description` |

## 申請の前に確かめた条件

| 条件 | 状態 | 確かめ方 |
| --- | --- | --- |
| すべてのツールに `title` がある | 済み | sync-school-mcp のテスト（PR #81） |
| すべてのツールに `readOnlyHint` と `destructiveHint` がある | 済み | sync-school-mcp のテスト（PR #81） |
| ツールの名前が64文字以内 | 済み | `references/mcp-tools.json` の一覧 |
| 読み出しと書き込みのツールが分かれている | 済み | ツールの一覧 |
| OAuth は DCR か CIMD に対応する | 済み | `/oauth/register` と CIMD |
| PKCE（S256） | 済み | `@cloudflare/workers-oauth-provider` |
| 401 で `WWW-Authenticate` に `resource_metadata` を返す | 済み | 2026-12-29 に本番で確かめた |
| プライバシーポリシーに AI 連携の記載がある | まだ | Sync-School-Homepage の PR #28 |
| `claude plugin validate --profile directory .` が通る | 済み | CI |
| すべてのツールを自分で試した | まだ | 下の「ツールを試した記録」 |
| 7つの同意 | まだ | 申請の画面で読んで同意する |

## ツールを試した記録

審査用のアカウントで、Claude の本番のコネクタから、すべてのツールを1回ずつ試す。試した日、結果、気づいたことを書く。

| ツール | 試した日 | 結果 | メモ |
| --- | --- | --- | --- |
| （申請の前に埋める） | | | |

## 申請の記録

| 日付 | 何をしたか | バージョン |
| --- | --- | --- |
| | | |

## 審査の指摘と直した内容

| 日付 | 指摘 | 直した内容 | バージョン |
| --- | --- | --- | --- |
| | | | |
