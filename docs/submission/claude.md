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

審査用のアカウント（`review-account.md`）で claude.ai の Sync School のコネクタにログインし、本番のすべてのツール（59個）を1回ずつ試す。審査用の学校祭の中身を変えないよう、試すために作るものの名前には【審査テスト】を付け、試したあとに消す。試した日、結果、気づいたことを書く。

### 試し方

1. claude.ai の設定のコネクタで Sync School のコネクタをいったん切り、`review@syncschool.jp` でログインし直す。
2. 新しい会話を始め、下の依頼を順に送る。書き込む前に Claude が内容を示して確かめるので、内容を読んでから了承する。
3. 下書きのお知らせはツールでは消せないので、試したあとアプリで消す。
4. 試し終えたら、コネクタを元のアカウントでログインし直す。

| # | 試すこと | 依頼 |
| --- | --- | --- |
| 1 | 読み出し | 「学校祭ID 1 のシンク祭で、私の役職と権限、学校祭の情報、カテゴリ、企画の一覧、お化け屋敷の企画の中身、入稿が足りない企画、タイムテーブル、プログラム、お知らせと下書き、マップ、空いている区画、割り当てられる役職を順に見せて」 |
| 2 | 企画を作って消す | 「【審査テスト】という名前の企画を、屋内企画のカテゴリで北校舎2Fの図書室に作って。そのあと紹介文を書き足し、混雑状況を「空いている」にして、混雑状況を見せて。ピンを外して置き直してから、企画を消して」 |
| 3 | 一括で作って消す | 「【審査テスト1】と【審査テスト2】の2つの企画を一度に作って。招待はしない。作れたら2つとも消して」 |
| 4 | 画像 | 「たこ焼きの企画に写真を足したいので、アップロード用のページを作って（写真をアップロードしたあと）アップロードした写真を確かめて、たこ焼きの企画の最後に足して」 |
| 5 | タイムテーブル | 「6月12日に【審査テスト】という列を作って、【審査テスト】というプログラムを10時から10時30分で作ってその列に載せて。プログラムの説明を直し、列の名前を直し、列を一番後ろに並べ替えてから、プログラムと列を消して」 |
| 6 | お知らせ | 「【審査テスト】というお知らせの下書きを作って、本文を直して（配信はしない）」 |
| 7 | 学校祭の情報とカテゴリ | 「学校祭の説明の最後に「（審査テスト）」と足して、すぐ元に戻して。【審査テスト】というカテゴリを作って名前を直し、一番後ろに並べ替えてから消して」 |
| 8 | マップ | 「【審査テスト】というエリアをフロア1つで作って名前を直し、一番後ろに並べ替えて。そのフロアの区画の層を見て、区画を1つ置いて、エリアを消して」 |
| 9 | 役職 | 「【審査テスト】という学校祭の役職を作って説明を直し、企画情報の更新の権限を付けて、企画名だけ編集できないようにしてから、権限を外して役職を消して」 |
| 10 | メンバー | 「【審査テスト】という企画を作って、invite-test@example.com をその企画の企画メンバーに招待し、送り直してから取り消して。review@syncschool.jp も企画メンバーに招待して（招待を受けたあと）その役職を外し、企画を消して。自分の実行委員（管理者）の役職のメモに「審査用」と書いて」 |

| ツール | 依頼 | 試した日 | 結果 | メモ |
| --- | --- | --- | --- | --- |
| `search_tenants` | 1 | | | |
| `list_my_roles` | 1 | | | |
| `get_role_permissions` | 1 | | | |
| `get_festival_info` | 1 | | | |
| `list_categories` | 1 | | | |
| `list_events` | 1 | | | |
| `get_event` | 1 | | | |
| `check_submission_status` | 1 | | | |
| `list_timetable` | 1 | | | |
| `list_programs` | 1 | | | |
| `list_notifications` | 1 | | | |
| `list_notification_drafts` | 1 | | | |
| `get_map` | 1 | | | |
| `list_empty_blocks` | 1 | | | |
| `get_role_assignments` | 1 | | | |
| `list_roles` | 1 | | | |
| `list_members` | 1 | | | |
| `create_event` | 2 | | | |
| `update_event` | 2 | | | |
| `update_event_status` | 2 | | | |
| `get_event_status` | 2 | | | |
| `delete_event_pin` | 2 | | | |
| `place_event_pin` | 2 | | | |
| `delete_event` | 2 | | | |
| `bulk_create_events` | 3 | | | |
| `create_image_upload_link` | 4 | | | |
| `list_uploaded_images` | 4 | | | |
| `add_images` | 4 | | | |
| `create_timetable_column` | 5 | | | |
| `create_program` | 5 | | | |
| `update_program` | 5 | | | |
| `update_timetable_column` | 5 | | | |
| `reorder_timetable_columns` | 5 | | | |
| `delete_program` | 5 | | | |
| `delete_timetable_column` | 5 | | | |
| `create_notification_draft` | 6 | | | |
| `update_notification_draft` | 6 | | | |
| `update_festival_info` | 7 | | | |
| `create_category` | 7 | | | |
| `update_category` | 7 | | | |
| `reorder_categories` | 7 | | | |
| `delete_category` | 7 | | | |
| `create_map_area` | 8 | | | |
| `update_map_area` | 8 | | | |
| `reorder_map_areas` | 8 | | | |
| `get_map_features` | 8 | | | |
| `replace_map_features` | 8 | | | |
| `delete_map_area` | 8 | | | |
| `create_role` | 9 | | | |
| `update_role` | 9 | | | |
| `grant_role_permission` | 9 | | | |
| `set_field_policies` | 9 | | | |
| `revoke_role_permission` | 9 | | | |
| `delete_role` | 9 | | | |
| `invite_member` | 10 | | | |
| `resend_invitation` | 10 | | | |
| `revoke_invitation` | 10 | | | |
| `update_member_memo` | 10 | | | |
| `remove_member_role` | 10 | | | |

## 申請の記録

| 日付 | 何をしたか | バージョン |
| --- | --- | --- |
| | | |

## 審査の指摘と直した内容

| 日付 | 指摘 | 直した内容 | バージョン |
| --- | --- | --- | --- |
| | | | |
