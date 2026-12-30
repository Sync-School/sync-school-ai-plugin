# Sync School の AI プラグイン

[Sync School](https://syncschool.jp) は学校祭（文化祭、学園祭、大学祭）の運営アプリです。このプラグインを AI サービスに入れると、利用者本人の Sync School のアカウントと役職の範囲で、学校祭のデータを AI と一緒に読み書きできます。

- 企画の一覧と詳細を見る、紹介文を見直して書き換える
- 学校から集めた企画の申請の表を整え、まとめて登録する
- タイムテーブル、マップ、カテゴリ、役職を作る、直す
- お知らせの下書きを作る（配信はアプリで行います）

プラグインにはSync School の MCP サーバ（`https://mcp.syncschool.jp/mcp`）への接続と、次の5つのスキルが入っています。

| スキル | 内容 | 接続が要るか |
| --- | --- | --- |
| `sync-school` | 学校祭と役職の選び方、書き込む前の確かめ方、画像とマップの手順、失敗の伝え方 | 要る |
| `event-description` | 企画の紹介文を、アプリの入力項目に合わせて作る | 要らない |
| `bulk-event-import` | 企画の申請の表を、一括作成の列に整える | 要らない |
| `notification-writing` | お知らせのタイトルと本文を作る | 要らない |
| `role-design` | 運営の体制から、役職と権限と編集できる項目の設定案を作る | 要らない |

## 入れ方

どの AI サービスでも、入れたあとに Sync School のアカウントでログインし、接続に同意すると使えます。接続はアプリの「AIと連携」の画面からいつでも解除できます。

### Claude Code

```
/plugin marketplace add Sync-School/sync-school-ai-plugin
/plugin install sync-school@sync-school
```

### Antigravity

```
agy plugin install https://github.com/Sync-School/sync-school-ai-plugin
```

### Gemini CLI

```
gemini extensions install https://github.com/Sync-School/sync-school-ai-plugin
```

### Claude（claude.ai）と ChatGPT

各社のディレクトリに載ったら、ディレクトリから入れられます。それまでは、設定のコネクタに `https://mcp.syncschool.jp/mcp` を足すと、MCP サーバだけを使えます。

### Gemini Enterprise

管理者が管理画面のコネクタに、カスタムの MCP サーバとして `https://mcp.syncschool.jp/mcp` を足します。スキルは [Releases](https://github.com/Sync-School/sync-school-ai-plugin/releases) にあるスキルごとの zip を付けます。Gemini Enterprise では、まだ試していません。

### Gemini アプリと、スキルに対応していない AI

Gemini アプリでは Web 版の設定からカスタムのコネクタとして `https://mcp.syncschool.jp/mcp` を足すと使えます（2026年12月29日に接続できることを確かめました）。

スキルを入れられない AI では[`prompts/`](prompts/) にあるプロンプトを会話の最初に貼ると、データに触れない4つのスキルと同じ手順で使えます。

## 書き込みのツールでできること

MCP サーバの書き込みのツールでは次のことができます。

- 企画、カテゴリ、タイムテーブルの列とプログラム、マップのエリアとピン、役職を作る、書き換える、消す
- メンバーを招待し、招待のメールを送る（送り直す）、招待を取り消す
- メンバーの役職を外す、役職の権限と編集できる項目を変える
- 学校祭を公開する、非公開に戻す

お知らせは下書きを作るだけで、配信はアプリで行います。支払いの機能はありません。どの操作も利用者の役職の権限の範囲でだけ行え、送る、消す、公開する、権限を変える操作の前には対象を示して利用者に確かめます。

## データの扱い

AI サービスには利用者の依頼に応じて、学校祭に登録された情報と、役職に応じて見えるメンバーの情報が渡ります。詳しくは[プライバシーポリシー](https://syncschool.jp/privacy)を見てください。

## 開発

Node.js 24 を使います。

```
npm ci
npm run build   # prompts/ と各 manifest のバージョンを生成する
npm run check   # 生成物、バージョン、スキル、接続先を検査する
npm test
```

`skills/` のスキルの参考資料はSync School の Server と MCP サーバの定義から作っています。元のファイルとそのハッシュは `sources.lock.json` に、MCP サーバのツールの一覧は `references/mcp-tools.json` にあります。週に1回、元の定義と比べ、違えば Issue を立てます。

## 問い合わせ

- 不具合と要望: [Issues](https://github.com/Sync-School/sync-school-ai-plugin/issues)
- Sync School の運営チーム: info@syncschool.jp
- セキュリティの問題: [SECURITY.md](SECURITY.md)

## ライセンス

[MIT](LICENSE)
