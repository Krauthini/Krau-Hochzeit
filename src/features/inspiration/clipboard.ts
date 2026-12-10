const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export function getPastedImages(items: DataTransferItemList): File[] {
  const files: File[] = [];
  for (const item of Array.from(items)) {
    if (item.kind !== "file" || !SUPPORTED_IMAGE_TYPES.has(item.type.toLowerCase())) continue;
    const file = item.getAsFile();
    if (file) files.push(file);
  }
  return files;
}
