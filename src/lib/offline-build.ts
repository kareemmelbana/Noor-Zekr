import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

// Include every client chunk so routes opened for the first time offline can load.
export function offlineAssets(): Plugin {
  return {
    name: "noor-offline-assets",
    apply: "build",
    generateBundle(_, bundle) {
      if (this.environment.name !== "client") return;
      const files = Object.keys(bundle).filter((name) => !name.endsWith(".map"));
      const hash = createHash("sha256").update(readFileSync("public/sw.js"));
      for (const file of [
        "manifest.webmanifest",
        "icon-192.png",
        "icon-512.png",
        "favicon.png",
        "arabesque.svg",
        "mosque-night.svg",
      ]) {
        hash.update(readFileSync(`public/${file}`));
      }
      for (const file of ["AmiriQuran-Regular.ttf", "NotoSansArabic.ttf", "ElMessiri.ttf"])
        hash.update(readFileSync(`public/fonts/${file}`));
      for (const name of files.sort()) {
        const item = bundle[name]!;
        hash.update(name).update(item.type === "chunk" ? item.code : item.source);
      }
      this.emitFile({
        type: "asset",
        fileName: "offline-assets.json",
        source: JSON.stringify({
          version: hash.digest("hex").slice(0, 16),
          files: files.map((file) => `/${file}`),
        }),
      });
    },
  };
}
