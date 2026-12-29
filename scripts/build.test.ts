import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildOutputs } from "./build.ts";
import { validRepository } from "./fixtures.ts";

describe("build", () => {
  it("package.json のバージョンをすべての manifest に書く", () => {
    const outputs = buildOutputs(validRepository());
    for (const path of [".claude-plugin/plugin.json", "plugin.json", ".antigravity-plugin/plugin.json", "gemini-extension.json"]) {
      assert.equal(JSON.parse(outputs.get(path) ?? "{}").version, "1.2.3", path);
    }
  });

  it("貼るプロンプトに、スキルの本文と参考資料がすべて入り、frontmatter は入らない", () => {
    const prompt = buildOutputs(validRepository()).get("prompts/event-description.md") ?? "";
    assert.match(prompt, /event-description の手順/);
    assert.match(prompt, /# event-description の項目/);
    assert.match(prompt, /バージョン 1\.2\.3/);
    assert.doesNotMatch(prompt, /^---\nname:/m);
    assert.doesNotMatch(prompt, /description: event-description のスキル/);
  });

  it("MCP を使うスキルのプロンプトは作らない", () => {
    assert.equal(buildOutputs(validRepository()).has("prompts/sync-school.md"), false);
  });
});
