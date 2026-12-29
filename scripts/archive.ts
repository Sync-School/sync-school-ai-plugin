import { createWriteStream, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { ZipArchive } from "archiver";

/** ルートからの相対パスの一覧を、そのパスのまま zip に入れる。zip の大きさ（バイト）を返す */
export async function writeZip(rootDirectory: string, paths: readonly string[], outputPath: string): Promise<number> {
  mkdirSync(dirname(outputPath), { recursive: true });
  const output = createWriteStream(outputPath);
  const archive = new ZipArchive({ zlib: { level: 9 } });
  const closed = new Promise<void>((resolve, reject) => {
    output.on("close", () => resolve());
    archive.on("error", reject);
  });
  archive.pipe(output);
  for (const path of paths) {
    archive.file(join(rootDirectory, path), { name: path });
  }
  await archive.finalize();
  await closed;
  return statSync(outputPath).size;
}
