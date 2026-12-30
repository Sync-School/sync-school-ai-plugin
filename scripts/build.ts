import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readRepository, requireFile, type RepositoryFiles } from "./repository.ts";
import { DATA_FREE_SKILLS, readSkill, type Skill } from "./skills.ts";

/** package.json のバージョンを書く manifest */
export const VERSIONED_MANIFESTS = [".claude-plugin/plugin.json", "plugin.json", ".antigravity-plugin/plugin.json", "gemini-extension.json"] as const;

export function readPackageVersion(files: RepositoryFiles): string {
  const packageJson = JSON.parse(requireFile(files, "package.json")) as { version?: unknown };
  if (typeof packageJson.version !== "string") {
    throw new Error("package.json に version がありません");
  }
  return packageJson.version;
}

function withVersion(manifest: string, version: string): string {
  const parsed = JSON.parse(manifest) as Record<string, unknown>;
  parsed.version = version;
  return `${JSON.stringify(parsed, null, 2)}\n`;
}

/** Claude のディレクトリに出すフォルダー。ディレクトリが受け付けるファイル（Markdown、JSON、画像）だけを置く */
export const CLAUDE_PLUGIN_DIRECTORY = "claude";

/** claude/ にそのまま写すテキストのファイル */
const CLAUDE_COPIED_FILES = [".mcp.json", "LICENSE"] as const;

/** claude/ に写す画像。テキストとして読めないので、中身を比べずにファイルごと写す */
export const CLAUDE_BINARY_COPIES = [{ source: "assets/icon.png", destination: `${CLAUDE_PLUGIN_DIRECTORY}/.claude-plugin/icon.png` }] as const;

/** claude/ の manifest。アイコンはディレクトリが読む .claude-plugin/icon.png を指す */
function buildClaudeManifest(manifest: string, version: string): string {
  const parsed = JSON.parse(manifest) as Record<string, unknown>;
  parsed.version = version;
  parsed.icon = "./.claude-plugin/icon.png";
  return `${JSON.stringify(parsed, null, 2)}\n`;
}

/** claude/ の中身。manifest、MCP の接続先、ライセンス、スキル */
export function buildClaudePlugin(files: RepositoryFiles, version: string): Map<string, string> {
  const outputs = new Map<string, string>();
  outputs.set(`${CLAUDE_PLUGIN_DIRECTORY}/.claude-plugin/plugin.json`, buildClaudeManifest(requireFile(files, ".claude-plugin/plugin.json"), version));
  for (const path of CLAUDE_COPIED_FILES) {
    outputs.set(`${CLAUDE_PLUGIN_DIRECTORY}/${path}`, requireFile(files, path));
  }
  for (const [path, content] of files) {
    if (path.startsWith("skills/")) {
      outputs.set(`${CLAUDE_PLUGIN_DIRECTORY}/${path}`, content);
    }
  }
  return outputs;
}

/** 貼るプロンプト。スキルの本文と参考資料をつなぎ、frontmatter は外す */
export function buildPrompt(skill: Skill, version: string): string {
  const sections = [
    `<!-- このファイルは npm run build で skills/${skill.name} から生成する。直接書き換えない -->`,
    "",
    `# Sync School のスキル「${skill.name}」（バージョン ${version}）`,
    "",
    "このプロンプトを AI との会話の最初に貼ってから、頼みたいことを書いてください。",
    "",
    "---",
    "",
    skill.body.trim(),
  ];
  for (const reference of skill.references) {
    sections.push("", "---", "", `<!-- ${reference.path} -->`, "", reference.content.trim());
  }
  return `${sections.join("\n")}\n`;
}

/** 生成するファイルのパスと中身 */
export function buildOutputs(files: RepositoryFiles): Map<string, string> {
  const version = readPackageVersion(files);
  const outputs = new Map<string, string>();
  for (const manifestPath of VERSIONED_MANIFESTS) {
    outputs.set(manifestPath, withVersion(requireFile(files, manifestPath), version));
  }
  for (const name of DATA_FREE_SKILLS) {
    outputs.set(`prompts/${name}.md`, buildPrompt(readSkill(files, name), version));
  }
  for (const [path, content] of buildClaudePlugin(files, version)) {
    outputs.set(path, content);
  }
  return outputs;
}

function main(): void {
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
  const outputs = buildOutputs(readRepository(rootDirectory));
  for (const [path, content] of outputs) {
    const fullPath = join(rootDirectory, path);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
  }
  for (const copy of CLAUDE_BINARY_COPIES) {
    const destination = join(rootDirectory, copy.destination);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(join(rootDirectory, copy.source), destination);
  }
  console.log(`${outputs.size + CLAUDE_BINARY_COPIES.length} 個のファイルを生成した`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
