import type { RepositoryFiles } from "./repository.ts";
import { DATA_FREE_SKILLS } from "./skills.ts";
import { buildOutputs } from "./build.ts";

function skillMarkdown(name: string, body: string): string {
  return `---\nname: ${name}\ndescription: ${name} のスキル\nlicense: MIT\n---\n\n${body}\n`;
}

/** 検査を通る最小のリポジトリ */
export function validRepository(): RepositoryFiles {
  const manifest = (extra: Record<string, unknown> = {}) => `${JSON.stringify({ name: "sync-school", version: "0.0.0", ...extra }, null, 2)}\n`;
  const files: RepositoryFiles = new Map([
    ["package.json", JSON.stringify({ name: "sync-school-ai-plugin", version: "1.2.3" })],
    [".claude-plugin/plugin.json", manifest()],
    ["plugin.json", manifest({ $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json" })],
    [".antigravity-plugin/plugin.json", manifest()],
    ["gemini-extension.json", manifest()],
    ["references/mcp-tools.json", JSON.stringify({ mcpRepository: "Sync-School/sync-school-mcp", mcpCommit: "0", tools: [{ name: "search_tenants" }, { name: "update_event" }] })],
    ["skills/sync-school/SKILL.md", skillMarkdown("sync-school", "最初に `search_tenants` を呼ぶ。外形は `campus_boundary` で置く。")],
    [".mcp.json", JSON.stringify({ mcpServers: { "sync-school": { type: "http", url: "https://mcp.syncschool.jp/mcp" } } })],
    ["LICENSE", "MIT License\n"],
    ["mcp.json", JSON.stringify({ mcpServers: { "sync-school": { type: "streamable-http", url: "https://mcp.syncschool.jp/mcp" } } })],
  ]);
  for (const name of DATA_FREE_SKILLS) {
    files.set(`skills/${name}/SKILL.md`, skillMarkdown(name, `${name} の手順。登録は \`update_event\` で行う。`));
    files.set(`skills/${name}/references/fields.md`, `# ${name} の項目\n`);
  }
  for (const [path, content] of buildOutputs(files)) {
    files.set(path, content);
  }
  return files;
}
