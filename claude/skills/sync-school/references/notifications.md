# お知らせ

- AI は `create_notification_draft` と `update_notification_draft` で下書きを作るところまでを行う。配信、配信の予約、取り消しはアプリで行う。
- 下書きを作ったら「アプリで下書きを開き、『配信する』か『配信を予約する』を押してください」と伝える。
- 学校祭のお知らせは学校祭の役職で、企画のお知らせは企画の役職で作る。企画の役職で結び付いた企画が2つ以上あるときは `eventId` を指定する。
- 配信の予定はすぐに配信（`instant`）、日時を予約（`scheduled`。時差つきの日時が要る）、未定（`undecided`）のどれかで下書きに入れられる。予約の日時は利用者に確かめる。
- 文面を考えるときは、スキル `notification-writing` の決まり（タイトルと本文の上限、書き方）に合わせる。
- 今ある下書きは `list_notification_drafts`、配信済みのお知らせは `list_notifications` で読む。
