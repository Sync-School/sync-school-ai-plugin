# 書き込みと取り消せない操作

## すべての書き込みで

1. 対象を特定する。企画なら `list_events` か `get_event`、役職なら `list_roles` で ID と今の値を確かめる。
2. 変える項目ごとに「今の値 → 変えたあとの値」を利用者に示す。
3. 利用者がはっきり了承してから書き込みのツールを呼ぶ。「たぶん」「いいかも」は了承として扱わない。
4. 結果の `before` を使い、何が変わったかを伝える。戻したいと言われたら、`before` の値で書き戻せるものは書き戻す。

## 取り消せない操作

ツールの印の `destructiveHint` が true のツールは、消す、置き換える、送るなど、元に戻せないか戻しにくい操作をする。次のものは特に、外れるものと届く相手を示してから呼ぶ。

| ツール | 呼ぶ前に示すこと |
| --- | --- |
| `delete_event`、`delete_program`、`delete_timetable_column`、`delete_category`、`delete_role`、`delete_map_area`、`delete_event_pin` | 消えるものの名前と、一緒に外れるもの（企画のピン、列のプログラムなど） |
| `replace_map_features` | 置き換えで消えるブロック、設備、壁と、外れる企画のピン |
| `update_map_area`、`update_festival_info` | 消える値や、フロアを減らすときに外れるもの |
| `update_event`、`update_program` | 開催時間を書き換えるときに、列から外れて消える開催時間 |
| `set_field_policies` | その役職のメンバーが編集できなくなる項目と、編集できるようになる項目 |
| `bulk_create_events` | 作る企画の件数と、招待を送る人数と役職の名前（招待はメールで届く） |
| `invite_member`、`resend_invitation` | 招待のメールが届く相手と役職 |
| `revoke_invitation`、`remove_member_role`、`revoke_role_permission` | できなくなる人と、できなくなること |

結果に `irreversible` が入っていたら、取り消せないことを利用者に伝える。`irreversible.removed` には消えたものが、`irreversible.sent` には送った招待が入る。

## まとめて書き込むとき

- 件数が多いときは、最初に数件だけ書き込んで結果を見せ、了承をもらってから残りを書き込む。
- 一括作成の結果は行ごとに `created`、`skipped`、`error` が返る。作れなかった行と理由を一覧にして伝える。
