import { parse } from "yaml";
import type { RepositoryFiles } from "./repository.ts";

/** スキルの frontmatter に置ける項目。Claude と Antigravity の両方が受け付けるものに絞る */
export const ALLOWED_FRONTMATTER_KEYS = ["name", "description", "license"] as const;

/** 接続がなくても使える4つのスキル。貼るプロンプトを作る */
export const DATA_FREE_SKILLS = ["event-description", "bulk-event-import", "notification-writing", "role-design"] as const;

export interface Skill {
  name: string;
  frontmatter: Record<string, unknown>;
  body: string;
  /** references/ のファイル。パスの順に並べる */
  references: { path: string; content: string }[];
}

const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n/;

export function splitFrontmatter(markdown: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = FRONTMATTER_PATTERN.exec(markdown);
  if (match === null) {
    return { frontmatter: {}, body: markdown };
  }
  const parsed: unknown = parse(match[1]);
  const frontmatter = typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : {};
  return { frontmatter, body: markdown.slice(match[0].length) };
}

export function listSkillNames(files: RepositoryFiles): string[] {
  const names = new Set<string>();
  for (const path of files.keys()) {
    const match = /^skills\/([^/]+)\/SKILL\.md$/.exec(path);
    if (match !== null) {
      names.add(match[1]);
    }
  }
  return [...names].sort();
}

export function readSkill(files: RepositoryFiles, name: string): Skill {
  const markdown = files.get(`skills/${name}/SKILL.md`);
  if (markdown === undefined) {
    throw new Error(`スキル ${name} の SKILL.md がありません`);
  }
  const { frontmatter, body } = splitFrontmatter(markdown);
  const prefix = `skills/${name}/references/`;
  const references = [...files.entries()]
    .filter(([path]) => path.startsWith(prefix))
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([path, content]) => ({ path: path.slice(`skills/${name}/`.length), content }));
  return { name, frontmatter, body, references };
}
