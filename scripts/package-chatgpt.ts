import { readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { writeZip } from "./archive.ts";

/** ChatGPT に上げる zip に入れるもの。ほかの AI の manifest、スクリプト、申請の記録は入れない */
const CHATGPT_ROOT_FILES = ["plugin.json", "mcp.json"];
const CHATGPT_DIRECTORIES = ["skills/", "assets/"];

export function selectChatgptFiles(paths: readonly string[]): string[] {
  return paths.filter((path) => CHATGPT_ROOT_FILES.includes(path) || CHATGPT_DIRECTORIES.some((directory) => path.startsWith(directory))).sort();
}

export function listAllFiles(rootDirectory: string): string[] {
  const paths: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory)) {
      if (entry === ".git" || entry === "node_modules" || entry === "dist") {
        continue;
      }
      const fullPath = join(directory, entry);
      if (statSync(fullPath).isDirectory()) {
        visit(fullPath);
        continue;
      }
      paths.push(relative(rootDirectory, fullPath).split(sep).join("/"));
    }
  };
  visit(rootDirectory);
  return paths;
}

async function main(): Promise<void> {
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), "..");
  const files = selectChatgptFiles(listAllFiles(rootDirectory));
  const outputPath = join(rootDirectory, "dist", "chatgpt", "sync-school.zip");
  const size = await writeZip(rootDirectory, files, outputPath);
  console.log(`${relative(rootDirectory, outputPath)}（${files.length} 個のファイル、${size} バイト）`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
