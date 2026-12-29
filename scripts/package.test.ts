import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { selectChatgptFiles } from "./package-chatgpt.ts";
import { checkSkillArchives, groupSkillFiles, MAX_SKILL_ARCHIVE_BYTES } from "./package-gemini-enterprise.ts";

const PATHS = [
  "plugin.json",
  "mcp.json",
  ".mcp.json",
  ".claude-plugin/plugin.json",
  ".antigravity-plugin/plugin.json",
  "gemini-extension.json",
  "skills/sync-school/SKILL.md",
  "skills/sync-school/references/maps.md",
  "skills/role-design/SKILL.md",
  "assets/icon.png",
  "scripts/build.ts",
  "docs/submission/claude.md",
];

describe("ChatGPT の zip", () => {
  it("ChatGPT の manifest、MCP の設定、スキル、アイコンだけを入れる", () => {
    assert.deepEqual(selectChatgptFiles(PATHS), [
      "assets/icon.png",
      "mcp.json",
      "plugin.json",
      "skills/role-design/SKILL.md",
      "skills/sync-school/SKILL.md",
      "skills/sync-school/references/maps.md",
    ]);
  });
});

describe("Gemini Enterprise の zip", () => {
  it("スキルごとに SKILL.md と参考資料をまとめる", () => {
    assert.deepEqual(Object.fromEntries(groupSkillFiles(PATHS)), {
      "role-design": ["skills/role-design/SKILL.md"],
      "sync-school": ["skills/sync-school/SKILL.md", "skills/sync-school/references/maps.md"],
    });
  });

  it("6つ目のスキルと、500KiB を超える zip で失敗する", () => {
    const sizes = new Map([
      ["a", 1],
      ["b", 1],
      ["c", 1],
      ["d", 1],
      ["e", 1],
      ["f", MAX_SKILL_ARCHIVE_BYTES + 1],
    ]);
    assert.deepEqual(checkSkillArchives(sizes), [
      { kind: "too_many_skills", count: 6 },
      { kind: "archive_too_large", skill: "f", bytes: MAX_SKILL_ARCHIVE_BYTES + 1 },
    ]);
  });

  it("5つまでで上限に収まれば通る", () => {
    assert.deepEqual(checkSkillArchives(new Map([["a", MAX_SKILL_ARCHIVE_BYTES]])), []);
  });
});
