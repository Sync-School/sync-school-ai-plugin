// archiver 8 は型を同梱していないので、使う分だけを書く
declare module "archiver" {
  import type { Writable } from "node:stream";
  export class ZipArchive {
    constructor(options?: { zlib?: { level?: number } });
    pipe(destination: Writable): void;
    file(path: string, data: { name: string }): void;
    finalize(): Promise<void>;
    on(event: "error", listener: (error: Error) => void): void;
  }
}
