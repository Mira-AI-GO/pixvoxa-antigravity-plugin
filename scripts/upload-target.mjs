// Accept only PixVoxa's prepared POST origin. Credentials belong in the form.
export function uploadTarget(value) {
  if (
    typeof value === "string" &&
    /^https:\/\/pixvoxa-prod-media-\d{12}-ap-northeast-1\.s3\.ap-northeast-1\.amazonaws\.com\/?$/.test(
      value,
    )
  ) {
    return new URL(value);
  }
  throw new Error(
    "Unexpected upload destination. Request a fresh PixVoxa upload form.",
  );
}
