# 編集できる項目の設定（FieldPolicy）

次の3つの権限では権限を持っていても、項目ごとに編集できるかどうかを役職ごとに決められる。たとえば「企画の担当者は紹介文と画像だけ書き換えられ、企画名は実行委員だけが書き換えられる」といった設定ができる。

## 企画編集（`event:update`）

| 項目名 | 内容 |
| --- | --- |
| `name` | 企画名 |
| `groupName` | 団体名 |
| `description` | 紹介文 |
| `duration` | 所要時間 |
| `generalCategoryId` | 全体カテゴリ |
| `customCategoryIds` | 学校祭のカテゴリ |
| `eventTimes` | 開催時間 |
| `links` | 関連リンク |
| `mapPlacement` | 開催場所 |
| `imageSource` | 画像 |

## リアルタイム情報管理（`event-status:manage`）

| 項目名 | 内容 |
| --- | --- |
| `type` | 混雑の示し方（人数、空席、待ち時間、その他） |
| `crowdedness` | 混雑の度合い |
| `comment` | 今の状況のひとこと（30文字まで） |

## 学校祭情報編集（`tenant:update`）

| 項目名 | 内容 |
| --- | --- |
| `name` | 学校祭の名前 |
| `schoolName` | 学校名 |
| `prefecture` | 都道府県 |
| `eventPlace` | 開催場所の名前 |
| `address` | 住所 |
| `accessInfo` | アクセス |
| `description` | 紹介文 |
| `links` | 関連リンク |
| `contactEmail` | 問い合わせのメールアドレス |
| `contactUrl` | 問い合わせの URL |
| `imageSource` | 画像 |
| `eventDates` | 開催日 |

学校祭の公開の設定（`isPublic`）は Sync School の開発チームだけが変えられる。役職の設定案には入れない。
