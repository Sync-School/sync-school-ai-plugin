import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildOutputs, CLAUDE_BINARY_COPIES, CLAUDE_PLUGIN_DIRECTORY, readPackageVersion, VERSIONED_MANIFESTS } from "./build.ts";
import { readRepository, requireFile, type RepositoryFiles } from "./repository.ts";
import { ALLOWED_FRONTMATTER_KEYS, listSkillNames, readSkill } from "./skills.ts";

export type CheckFailure =
  | { kind: "generated_out_of_date"; file: string }
  | { kind: "generated_leftover"; file: string }
  | { kind: "binary_out_of_date"; file: string }
  | { kind: "version_mismatch"; file: string; version: string; expected: string }
  | { kind: "frontmatter_key"; skill: string; key: string }
  | { kind: "skill_name_mismatch"; skill: string; name: string }
  | { kind: "unknown_tool"; file: string; name: string }
  | { kind: "non_production_endpoint"; file: string; match: string };

/** claude/ の中で、生成せずに手で書くファイル */
const CLAUDE_HANDWRITTEN_FILES = new Set([`${CLAUDE_PLUGIN_DIRECTORY}/README.md`]);

/** スキルの中で `snake_case` の形でも、ツールの名前ではない語（項目の値など） */
export const NON_TOOL_WORDS = new Set(["campus_boundary", "festival_role", "shared_event_role", "event_only_role", "event_pins"]);

/** 本番以外の接続先。Sync School の dev、stg、demo の環境と、Cloudflare の workers.dev */
const NON_PRODUCTION_PATTERNS = [/\b(?:dev|stg|demo)-[a-z0-9-]*\.syncschool\.jp\b/g, /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.workers\.dev\b/g, /\b(?:dev|stg|demo)\.syncschool\.jp\b/g];

/** 接続先を調べるファイル。検査のスクリプトとテストは除く */
function isEndpointCheckTarget(path: string): boolean {
  return !path.startsWith("scripts/") && path !== "package-lock.json";
}

function readToolNames(files: RepositoryFiles): Set<string> {
  const snapshot = JSON.parse(requireFile(files, "references/mcp-tools.json")) as { tools: { name: string }[] };
  return new Set(snapshot.tools.map((tool) => tool.name));
}

function checkGenerated(files: RepositoryFiles): CheckFailure[] {
  const failures: CheckFailure[] = [];
  const outputs = buildOutputs(files);
  for (const [path, content] of outputs) {
    if (files.get(path) !== content) {
      failures.push({ kind: "generated_out_of_date", file: path });
    }
  }
  // 元のスキルを消したのに claude/ に残ったファイル
  for (const path of files.keys()) {
    if (path.startsWith(`${CLAUDE_PLUGIN_DIRECTORY}/`) && !outputs.has(path) && !CLAUDE_HANDWRITTEN_FILES.has(path)) {
      failures.push({ kind: "generated_leftover", file: path });
    }
  }
  return failures;
}

/** claude/ に写した画像が元と同じか */
export function checkBinaryCopies(rootDirectory: string): CheckFailure[] {
  const failures: CheckFailure[] = [];
  for (const copy of CLAUDE_BINARY_COPIES) {
    const destination = join(rootDirectory, copy.destination);
    if (!existsSync(destination) || !readFileSync(destination).equals(readFileSync(join(rootDirectory, copy.source)))) {
      failures.push({ kind: "binary_out_of_date", file: copy.destination });
    }
  }
  return failures;
}

function checkVersions(files: RepositoryFiles): CheckFailure[] {
  const expected = readPackageVersion(files);
  const failures: CheckFailure[] = [];
  for (const path of VERSIONED_MANIFESTS) {
    const manifest = JSON.parse(requireFile(files, path)) as { version?: unknown };
    const version = typeof manifest.version === "string" ? manifest.version : "";
    if (version !== expected) {
      failures.push({ kind: "version_mismatch", file: path, version, expected });
    }
  }
  return failures;
}

function checkSkills(files: RepositoryFiles): CheckFailure[] {
  const failures: CheckFailure[] = [];
  const allowedKeys: readonly string[] = ALLOWED_FRONTMATTER_KEYS;
  for (const name of listSkillNames(files)) {
    const skill = readSkill(files, name);
    for (const key of Object.keys(skill.frontmatter)) {
      if (!allowedKeys.includes(key)) {
        failures.push({ kind: "frontmatter_key", skill: name, key });
      }
    }
    if (skill.frontmatter.name !== name) {
      failures.push({ kind: "skill_name_mismatch", skill: name, name: String(skill.frontmatter.name ?? "") });
    }
  }
  return failures;
}

function checkToolNames(files: RepositoryFiles): CheckFailure[] {
  const toolNames = readToolNames(files);
  const failures: CheckFailure[] = [];
  for (const [path, content] of files) {
    if (!path.startsWith("skills/") && !path.startsWith("prompts/")) {
      continue;
    }
    for (const match of content.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) {
      const word = match[1];
      if (!toolNames.has(word) && !NON_TOOL_WORDS.has(word)) {
        failures.push({ kind: "unknown_tool", file: path, name: word });
      }
    }
  }
  return failures;
}

function checkEndpoints(files: RepositoryFiles): CheckFailure[] {
  const failures: CheckFailure[] = [];
  for (const [path, content] of files) {
    if (!isEndpointCheckTarget(path)) {
      continue;
    }
    for (const pattern of NON_PRODUCTION_PATTERNS) {
      for (const match of content.matchAll(pattern)) {
        failures.push({ kind: "non_production_endpoint", file: path, match: match[0] });
      }
    }
  }
  return failures;
}

export function checkRepository(files: RepositoryFiles): CheckFailure[] {
  return [...checkGenerated(files), ...checkVersions(files), ...checkSkills(files), ...checkToolNames(files), ...checkEndpoints(files)];
}

export function describeFailure(failure: CheckFailure): string {
  switch (failure.kind) {
    case "generated_out_of_date":
      return `${failure.file}: 生成し直すと変わる。npm run build を実行してコミットする`;
    case "generated_leftover":
      return `${failure.file}: 生成されないファイルが残っている。消してコミットする`;
    case "binary_out_of_date":
      return `${failure.file}: 元の画像と違う。npm run build を実行してコミットする`;
    case "version_mismatch":
      return `${failure.file}: バージョンが ${failure.version} で、package.json の ${failure.expected} と違う`;
    case "frontmatter_key":
      return `skills/${failure.skill}/SKILL.md: frontmatter の ${failure.key} は置けない（${ALLOWED_FRONTMATTER_KEYS.join("、")} だけ）`;
    case "skill_name_mismatch":
      return `skills/${failure.skill}/SKILL.md: frontmatter の name（${failure.name}）がフォルダー名と違う`;
    case "unknown_tool":
      return `${failure.file}: ${failure.name} は MCP サーバのツールにない（references/mcp-tools.json）`;
    case "non_production_endpoint":
      return `${failure.file}: 本番以外の接続先 ${failure.match} がある`;
  }
}

function main(): void {
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
  const failures = [...checkRepository(readRepository(rootDirectory)), ...checkBinaryCopies(rootDirectory)];
  for (const failure of failures) {
    console.error(describeFailure(failure));
  }
  if (failures.length > 0) {
    process.exitCode = 1;
    return;
  }
  console.log("検査を通った");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
