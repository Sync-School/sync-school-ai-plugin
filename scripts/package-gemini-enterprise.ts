import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { writeZip } from "./archive.ts";
import { listAllFiles } from "./package-chatgpt.ts";

/** Gemini Enterprise の管理者がカスタムの MCP サーバに付けられるスキルの zip の上限 */
export const MAX_SKILL_ARCHIVES = 5;
export const MAX_SKILL_ARCHIVE_BYTES = 500 * 1024;

export type SkillArchiveFailure = { kind: "too_many_skills"; count: number } | { kind: "archive_too_large"; skill: string; bytes: number };

/** スキルの名前ごとに、zip に入れるファイル（SKILL.md と references/） */
export function groupSkillFiles(paths: readonly string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const path of [...paths].sort()) {
    const match = /^skills\/([^/]+)\/(.+)$/.exec(path);
    if (match === null) {
      continue;
    }
    const files = groups.get(match[1]) ?? [];
    files.push(path);
    groups.set(match[1], files);
  }
  return groups;
}

export function checkSkillArchives(sizes: ReadonlyMap<string, number>): SkillArchiveFailure[] {
  const failures: SkillArchiveFailure[] = [];
  if (sizes.size > MAX_SKILL_ARCHIVES) {
    failures.push({ kind: "too_many_skills", count: sizes.size });
  }
  for (const [skill, bytes] of sizes) {
    if (bytes > MAX_SKILL_ARCHIVE_BYTES) {
      failures.push({ kind: "archive_too_large", skill, bytes });
    }
  }
  return failures;
}

async function main(): Promise<void> {
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
  const sizes = new Map<string, number>();
  for (const [skill, files] of groupSkillFiles(listAllFiles(rootDirectory))) {
    // zip の中では、スキルのフォルダーをルートにする
    const skillRoot = join(rootDirectory, "skills");
    const outputPath = join(rootDirectory, "dist", "gemini-enterprise", `${skill}.zip`);
    const size = await writeZip(skillRoot, files.map((path) => path.slice("skills/".length)), outputPath);
    sizes.set(skill, size);
    console.log(`${relative(rootDirectory, outputPath)}（${size} バイト）`);
  }
  const failures = checkSkillArchives(sizes);
  for (const failure of failures) {
    if (failure.kind === "too_many_skills") {
      console.error(`スキルが ${failure.count} 個あり、Gemini Enterprise に付けられる ${MAX_SKILL_ARCHIVES} 個を超える`);
      continue;
    }
    console.error(`${failure.skill}.zip が ${failure.bytes} バイトで、${MAX_SKILL_ARCHIVE_BYTES} バイトを超える`);
  }
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
