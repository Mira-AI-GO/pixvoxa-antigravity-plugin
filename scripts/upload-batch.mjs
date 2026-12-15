import fs from "node:fs/promises";
import { createReadStream, openAsBlob } from "node:fs";
import path from "node:path";
import { uploadTarget } from "./upload-target.mjs";
import crypto from "node:crypto";
// Input is a private workspace manifest: {files:[{path,prepared:{assetId,fileId,upload}}]}.
// Obtain each prepared response through MCP. No access token is needed here.
// Signed URLs are never printed. Output contains only stable IDs and checksums.
const [manifestPath, outputPath] = process.argv.slice(2);
if (!manifestPath || !outputPath)
  throw new Error(
    "Usage: node upload-batch.mjs <private-input.json> <result-manifest.json>",
  );
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
if (
  !Array.isArray(manifest.files) ||
  manifest.files.length < 1 ||
  manifest.files.length > 20
)
  throw new Error("Provide 1–20 files");
await fs.writeFile(outputPath, '{"files":[]}\n', { mode: 0o600, flag: "wx" });
const results = new Array(manifest.files.length);
let next = 0,
  saving = Promise.resolve();
function persist() {
  const data =
    JSON.stringify({ files: results.filter(Boolean) }, null, 2) + "\n";
  saving = saving.then(async () => {
    const temporary = outputPath + ".tmp";
    await fs.writeFile(temporary, data, { mode: 0o600, flag: "wx" });
    await fs.rename(temporary, outputPath);
  });
  return saving;
}
async function worker() {
  while (next < manifest.files.length) {
    const index = next++,
      entry = manifest.files[index],
      p = entry.prepared?.data || entry.prepared;
    try {
      const url = uploadTarget(p.upload.url);
      const stat = await fs.lstat(entry.path);
      if (!stat.isFile() || stat.size > 209715200)
        throw new Error("Unsupported local file");
      const digest = crypto.createHash("sha256");
      for await (const chunk of createReadStream(entry.path))
        digest.update(chunk);
      const form = new FormData();
      for (const [key, value] of Object.entries(p.upload.fields))
        form.append(key, String(value));
      form.append(
        "file",
        await openAsBlob(entry.path, {
          type: p.upload.fields["Content-Type"] || "application/octet-stream",
        }),
        path.basename(entry.path),
      );
      const response = await fetch(url, {
        method: "POST",
        body: form,
        redirect: "error",
        signal: AbortSignal.timeout(300000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      results[index] = {
        path: entry.path,
        assetId: p.assetId,
        fileId: p.fileId,
        sha256: digest.digest("hex"),
        byteSize: stat.size,
        uploaded: true,
      };
    } catch (error) {
      results[index] = {
        path: entry.path,
        assetId: p?.assetId,
        uploaded: false,
        error: error.message,
      };
    }
    await persist();
  }
}
await Promise.all(
  Array.from({ length: Math.min(3, manifest.files.length) }, worker),
);
console.log(
  JSON.stringify({
    uploaded: results.filter((f) => f.uploaded).length,
    failed: results.filter((f) => !f.uploaded).length,
    manifest: outputPath,
  }),
);
if (results.some((f) => !f.uploaded)) process.exitCode = 1;
