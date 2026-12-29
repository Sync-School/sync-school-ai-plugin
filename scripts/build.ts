import { mkdirSync, writeFileSync } from "node:fs";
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
  console.log(`${outputs.size} 個のファイルを生成した`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
