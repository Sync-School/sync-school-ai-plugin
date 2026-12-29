import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compareSources, compareTools, extractTools, sha256, type SourcesLock } from "./compare-sources.ts";

const LOCK: SourcesLock = {
  updatedAt: "2026-12-29",
  sources: [
    { repository: "Sync-School/Sync-School-Server", ref: "main", path: "a.ts", commit: "0", sha256: sha256("A"), usedBy: ["skills/x/references/a.md"] },
    { repository: "Sync-School/Sync-School-Server", ref: "main", path: "b.ts", commit: "0", sha256: sha256("B"), usedBy: ["skills/x/references/b.md"] },
  ],
};

describe("元のファイルとの比較", () => {
  it("ハッシュが同じなら違いはない", async () => {
    const contents: Record<string, string> = { "a.ts": "A", "b.ts": "B" };
    assert.deepEqual(await compareSources(LOCK, async (_repository, _ref, path) => contents[path] ?? null), []);
  });

  it("変わったファイルと見つからないファイルを、使う参考資料と一緒に返す", async () => {
    const contents: Record<string, string> = { "a.ts": "A2" };
    assert.deepEqual(await compareSources(LOCK, async (_repository, _ref, path) => contents[path] ?? null), [
      { kind: "source_changed", repository: "Sync-School/Sync-School-Server", path: "a.ts", usedBy: ["skills/x/references/a.md"] },
      { kind: "source_missing", repository: "Sync-School/Sync-School-Server", path: "b.ts", usedBy: ["skills/x/references/b.md"] },
    ]);
  });
});

describe("MCP のツールの比較", () => {
  const snapshot = [
    { name: "search_tenants", title: "学校祭を探す", readOnlyHint: true, destructiveHint: false },
    { name: "delete_event", title: "企画を消す", readOnlyHint: false, destructiveHint: true },
  ];

  it("増えた、消えた、印が変わったツールを返す", () => {
    const current = [
      { name: "search_tenants", title: "学校祭を探す", readOnlyHint: true, destructiveHint: true },
      { name: "get_map_preview", title: "マップのプレビューを見る", readOnlyHint: true, destructiveHint: false },
    ];
    assert.deepEqual(compareTools(snapshot, current), [
      { kind: "tool_changed", name: "search_tenants", fields: ["destructiveHint"] },
      { kind: "tool_added", name: "get_map_preview" },
      { kind: "tool_removed", name: "delete_event" },
    ]);
  });

  it("同じなら違いはない", () => {
    assert.deepEqual(compareTools(snapshot, snapshot), []);
  });

  it("ツールの定義から、名前、title、印を取り出す。共通の定数の印も読む", () => {
    const sources = [
      'export const UPDATE_ANNOTATIONS: ToolAnnotations = { readOnlyHint: false, destructiveHint: false, openWorldHint: false, idempotentHint: true };',
      [
        "export const updateEvent = defineTool({",
        '  name: "update_event",',
        '  title: "企画の情報を書き換える",',
        "  annotations: UPDATE_ANNOTATIONS,",
        "});",
        "export const deleteEvent = defineTool({",
        '  name: "delete_event",',
        '  title: "企画を消す",',
        "  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false, idempotentHint: false },",
        "});",
      ].join("\n"),
    ];
    assert.deepEqual(extractTools(sources), [
      { name: "update_event", title: "企画の情報を書き換える", readOnlyHint: false, destructiveHint: false },
      { name: "delete_event", title: "企画を消す", readOnlyHint: false, destructiveHint: true },
    ]);
  });
});
