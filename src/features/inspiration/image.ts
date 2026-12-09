export const MAX_INPUT_BYTES = 20 * 1024 * 1024;
export const MAX_JPEG_BYTES = 5 * 1024 * 1024;
export const MAX_DIMENSION = 2000;

const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

export function validatePhoto(file: Pick<File, "name" | "type" | "size">): void {
  if (file.size > MAX_INPUT_BYTES) throw new Error("Das Foto darf höchstens 20 MB groß sein.");
  if (!TYPES.has(file.type.toLowerCase()) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
    throw new Error("Bitte wähle ein JPEG-, PNG- oder WebP-Foto. HEIC funktioniert nur, wenn dein Browser es unterstützt.");
  }
}

export function fitDimensions(width: number, height: number): { width: number; height: number } {
  if (!width || !height) throw new Error("Das Foto konnte nicht gelesen werden.");
  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function preparePhoto(file: File): Promise<Blob> {
  validatePhoto(file);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      throw new Error("Das Foto konnte nicht geöffnet werden. Für HEIC bitte auf diesem Gerät in JPEG umwandeln oder einen unterstützten Browser verwenden.");
    }
    const dimensions = fitDimensions(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Das Foto konnte nicht verarbeitet werden.");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.7, 0.55, 0.4]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob?.type === "image/jpeg" && blob.size <= MAX_JPEG_BYTES) return blob;
    }
    throw new Error("Das Foto konnte nicht auf 5 MB verkleinert werden. Bitte wähle ein kleineres Foto.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
