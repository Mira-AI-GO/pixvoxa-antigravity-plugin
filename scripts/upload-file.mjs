import fs from "node:fs/promises";
import { openAsBlob } from "node:fs";
import { uploadTarget } from "./upload-target.mjs";
import path from "node:path";
const [filePath, preparedPath] = process.argv.slice(2);
if (!filePath || !preparedPath)
  throw new Error(
    "Usage: node upload-file.mjs <local-file> <prepared-response.json>",
  );
const prepared = JSON.parse(await fs.readFile(preparedPath, "utf8"));
const value = prepared.data || prepared;
const target = uploadTarget(value.upload.url);
const stat = await fs.lstat(filePath);
if (!stat.isFile()) throw new Error("Select a regular file");
const form = new FormData();
for (const [key, field] of Object.entries(value.upload.fields))
  form.append(key, String(field));
form.append(
  "file",
  await openAsBlob(filePath, {
    type: value.upload.fields["Content-Type"] || "application/octet-stream",
  }),
  path.basename(filePath),
);
const response = await fetch(target, {
  method: "POST",
  body: form,
  redirect: "error",
  signal: AbortSignal.timeout(600000),
});
if (!response.ok) throw new Error(`Upload failed with HTTP ${response.status}`);
console.log(
  JSON.stringify({
    assetId: value.assetId,
    fileId: value.fileId,
    uploaded: true,
  }),
);
