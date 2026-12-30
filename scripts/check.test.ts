import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkRepository, type CheckFailure } from "./check.ts";
import { validRepository } from "./fixtures.ts";

/** スキルのファイルを書き換え、claude/ の写しもそろえる */
function setSkillFile(files: Map<string, string>, path: string, content: string): void {
  files.set(path, content);
  files.set(`claude/${path}`, content);
}

function kinds(failures: CheckFailure[]): string[] {
  return failures.map((failure) => failure.kind);
}

describe("check", () => {
  it("正しいリポジトリは通る", () => {
    assert.deepEqual(checkRepository(validRepository()), []);
  });

  it("生成し直すと変わるファイルがあれば失敗する", () => {
    const files = validRepository();
    files.set("prompts/role-design.md", "古いプロンプト\n");
    assert.deepEqual(checkRepository(files), [{ kind: "generated_out_of_date", file: "prompts/role-design.md" }]);
  });

  it("元のスキルにない claude/ のファイルで失敗する", () => {
    const files = validRepository();
    files.set("claude/skills/removed/SKILL.md", "消したスキル\n");
    assert.deepEqual(checkRepository(files), [{ kind: "generated_leftover", file: "claude/skills/removed/SKILL.md" }]);
  });

  it("claude/README.md は手で書くので通る", () => {
    const files = validRepository();
    files.set("claude/README.md", "# Sync School\n");
    assert.deepEqual(checkRepository(files), []);
  });

  it("manifest のバージョンが package.json と違えば失敗する", () => {
    const files = validRepository();
    files.set("gemini-extension.json", `${JSON.stringify({ name: "sync-school", version: "0.9.0" }, null, 2)}\n`);
    assert.ok(checkRepository(files).some((failure) => failure.kind === "version_mismatch" && failure.file === "gemini-extension.json"));
  });

  it("置けない frontmatter の項目と、フォルダー名と違う name で失敗する", () => {
    const files = validRepository();
    setSkillFile(files, "skills/sync-school/SKILL.md", "---\nname: other\ndescription: x\nmetadata:\n  a: 1\n---\n本文\n");
    assert.deepEqual(kinds(checkRepository(files)).sort(), ["frontmatter_key", "skill_name_mismatch"]);
  });

  it("MCP サーバにないツールの名前で失敗する", () => {
    const files = validRepository();
    setSkillFile(files, "skills/sync-school/references/extra.md", "`delete_everything` を呼ぶ\n");
    assert.deepEqual(checkRepository(files), [{ kind: "unknown_tool", file: "skills/sync-school/references/extra.md", name: "delete_everything" }]);
  });

  it("本番以外の接続先で失敗する", () => {
    const files = validRepository();
    files.set("mcp.json", JSON.stringify({ url: "https://dev-mcp.syncschool.jp/mcp" }));
    files.set("README.md", "https://sync-school-mcp.example.workers.dev/mcp\n");
    const failures = checkRepository(files).filter((failure) => failure.kind === "non_production_endpoint");
    assert.deepEqual(
      failures.map((failure) => (failure.kind === "non_production_endpoint" ? failure.match : "")),
      ["dev-mcp.syncschool.jp", "sync-school-mcp.example.workers.dev"],
    );
  });

  it("本番の接続先は通る", () => {
    const files = validRepository();
    files.set("README.md", "https://mcp.syncschool.jp/mcp と https://syncschool.jp/privacy\n");
    assert.deepEqual(checkRepository(files), []);
  });
});
