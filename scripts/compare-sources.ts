import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readRepository, requireFile } from "./repository.ts";

export interface SourceEntry {
  repository: string;
  ref: string;
  path: string;
  commit: string;
  sha256: string;
  usedBy: string[];
}

export interface SourcesLock {
  updatedAt: string;
  sources: SourceEntry[];
}

export interface ToolSnapshot {
  name: string;
  title: string;
  readOnlyHint: boolean;
  destructiveHint: boolean;
}

export interface McpToolsSnapshot {
  mcpRepository: string;
  mcpCommit: string;
  tools: ToolSnapshot[];
}

export type SourceDifference =
  | { kind: "source_changed"; repository: string; path: string; usedBy: string[] }
  | { kind: "source_missing"; repository: string; path: string; usedBy: string[] }
  | { kind: "tool_added"; name: string }
  | { kind: "tool_removed"; name: string }
  | { kind: "tool_changed"; name: string; fields: string[] };

/** 元のファイルを読む。見つからなければ null */
export type SourceReader = (repository: string, ref: string, path: string) => Promise<string | null>;

export function sha256(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}

export async function compareSources(lock: SourcesLock, read: SourceReader): Promise<SourceDifference[]> {
  const differences: SourceDifference[] = [];
  for (const source of lock.sources) {
    const content = await read(source.repository, source.ref, source.path);
    if (content === null) {
      differences.push({ kind: "source_missing", repository: source.repository, path: source.path, usedBy: source.usedBy });
      continue;
    }
    if (sha256(content) !== source.sha256) {
      differences.push({ kind: "source_changed", repository: source.repository, path: source.path, usedBy: source.usedBy });
    }
  }
  return differences;
}

const COMPARED_TOOL_FIELDS = ["title", "readOnlyHint", "destructiveHint"] as const;

export function compareTools(snapshot: readonly ToolSnapshot[], current: readonly ToolSnapshot[]): SourceDifference[] {
  const differences: SourceDifference[] = [];
  const snapshotByName = new Map(snapshot.map((tool) => [tool.name, tool]));
  const currentByName = new Map(current.map((tool) => [tool.name, tool]));
  for (const tool of current) {
    const previous = snapshotByName.get(tool.name);
    if (previous === undefined) {
      differences.push({ kind: "tool_added", name: tool.name });
      continue;
    }
    const fields = COMPARED_TOOL_FIELDS.filter((field) => previous[field] !== tool[field]);
    if (fields.length > 0) {
      differences.push({ kind: "tool_changed", name: tool.name, fields: [...fields] });
    }
  }
  for (const tool of snapshot) {
    if (!currentByName.has(tool.name)) {
      differences.push({ kind: "tool_removed", name: tool.name });
    }
  }
  return differences;
}

/** ツールの定義のファイルから、名前、title、印を取り出す（defineTool の書き方に合わせる） */
export function extractTools(sourceFiles: readonly string[]): ToolSnapshot[] {
  const constants = new Map<string, { readOnlyHint: boolean; destructiveHint: boolean }>();
  const tools: ToolSnapshot[] = [];
  const annotationPattern = /readOnlyHint:\s*(true|false),\s*destructiveHint:\s*(true|false)/;
  for (const source of sourceFiles) {
    for (const match of source.matchAll(/(?:export )?const ([A-Z_]+)(?:: ToolAnnotations)?\s*=\s*\{([^}]*)\}/g)) {
      const annotation = annotationPattern.exec(match[2]);
      if (annotation !== null) {
        constants.set(match[1], { readOnlyHint: annotation[1] === "true", destructiveHint: annotation[2] === "true" });
      }
    }
  }
  for (const source of sourceFiles) {
    for (const block of source.split(/defineTool\(\{/).slice(1)) {
      const name = /^\s*name:\s*"([a-z_]+)"/m.exec(block);
      const title = /^\s*title:\s*"([^"]+)"/m.exec(block);
      const annotationsLine = /^\s*annotations:\s*(.+?),?$/m.exec(block);
      if (name === null || title === null || annotationsLine === null) {
        continue;
      }
      const inline = annotationPattern.exec(annotationsLine[1]);
      const constant = constants.get(annotationsLine[1].replace(/[,\s]/g, ""));
      const annotation = inline !== null ? { readOnlyHint: inline[1] === "true", destructiveHint: inline[2] === "true" } : constant;
      if (annotation === undefined) {
        throw new Error(`${name[1]} の印を読み取れない: ${annotationsLine[1]}`);
      }
      tools.push({ name: name[1], title: title[1], ...annotation });
    }
  }
  return tools;
}

export function describeDifference(difference: SourceDifference): string {
  switch (difference.kind) {
    case "source_changed":
      return `- ${difference.repository} の \`${difference.path}\` が変わった。使う参考資料: ${difference.usedBy.join("、")}`;
    case "source_missing":
      return `- ${difference.repository} の \`${difference.path}\` が見つからない。使う参考資料: ${difference.usedBy.join("、")}`;
    case "tool_added":
      return `- MCP にツール \`${difference.name}\` が増えた`;
    case "tool_removed":
      return `- MCP からツール \`${difference.name}\` が消えた`;
    case "tool_changed":
      return `- MCP のツール \`${difference.name}\` の ${difference.fields.join("、")} が変わった`;
  }
}

/** GitHub の Contents API で読む。GITHUB_TOKEN に読み取りのトークンを入れる */
function createGitHubReader(token: string): SourceReader {
  return async (repository, ref, path) => {
    const response = await fetch(`https://api.github.com/repos/${repository}/contents/${path}?ref=${encodeURIComponent(ref)}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw+json", "User-Agent": "sync-school-ai-plugin" },
    });
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`${repository}/${path} を読めない（${response.status}）`);
    }
    return response.text();
  };
}

async function listMcpToolSources(token: string, repository: string): Promise<string[]> {
  const response = await fetch(`https://api.github.com/repos/${repository}/contents/src/usecases/tools?ref=main`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "sync-school-ai-plugin" },
  });
  if (!response.ok) {
    throw new Error(`MCP のツールの一覧を読めない（${response.status}）`);
  }
  const entries = (await response.json()) as { name: string; path: string }[];
  const read = createGitHubReader(token);
  const sources: string[] = [];
  for (const entry of entries.filter((item) => item.name.endsWith(".ts"))) {
    const content = await read(repository, "main", entry.path);
    if (content !== null) {
      sources.push(content);
    }
  }
  return sources;
}

async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  if (token === undefined || token === "") {
    throw new Error("GITHUB_TOKEN がない");
  }
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
  const files = readRepository(rootDirectory);
  const lock = JSON.parse(requireFile(files, "sources.lock.json")) as SourcesLock;
  const snapshot = JSON.parse(requireFile(files, "references/mcp-tools.json")) as McpToolsSnapshot;
  const differences = [
    ...(await compareSources(lock, createGitHubReader(token))),
    ...compareTools(snapshot.tools, extractTools(await listMcpToolSources(token, snapshot.mcpRepository))),
  ];
  // 違いは標準出力に Markdown で出す。ワークフローが Issue の本文に使う。違いがなければ何も出さない（空行も出すと Issue が立つ）
  if (differences.length > 0) {
    console.log(differences.map(describeDifference).join("\n"));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
