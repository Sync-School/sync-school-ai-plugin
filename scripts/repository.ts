import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";

/** リポジトリのファイルを、ルートからの相対パス（区切りは /）と中身の対応で持つ */
export type RepositoryFiles = Map<string, string>;

const SKIPPED_DIRECTORIES = new Set([".git", "node_modules", "dist"]);
const TEXT_EXTENSIONS = [".md", ".json", ".ts", ".yml", ".yaml", ".txt"];
const TEXT_FILE_NAMES = new Set(["LICENSE", ".gitignore", ".nvmrc"]);

function isTextFile(path: string): boolean {
  return TEXT_EXTENSIONS.some((extension) => path.endsWith(extension)) || TEXT_FILE_NAMES.has(basename(path));
}

/** ルートの下のテキストのファイルをすべて読む */
export function readRepository(rootDirectory: string): RepositoryFiles {
  const files: RepositoryFiles = new Map();
  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory)) {
      if (SKIPPED_DIRECTORIES.has(entry)) {
        continue;
      }
      const fullPath = join(directory, entry);
      const relativePath = relative(rootDirectory, fullPath).split(sep).join("/");
      if (statSync(fullPath).isDirectory()) {
        visit(fullPath);
        continue;
      }
      if (isTextFile(relativePath)) {
        files.set(relativePath, readFileSync(fullPath, "utf8"));
      }
    }
  };
  visit(rootDirectory);
  return files;
}

export function requireFile(files: RepositoryFiles, path: string): string {
  const content = files.get(path);
  if (content === undefined) {
    throw new Error(`${path} がありません`);
  }
  return content;
}
