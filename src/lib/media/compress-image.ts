export interface CompressedImageResult {
  blob: Blob;
  width: number;
  height: number;
  mimeType: string;
  extension: string;
}

/**
 * Resize and compress an image file in the browser before uploading to Storage.
 * Prefers WebP when supported, falling back to JPEG.
 */
export async function compressImage(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1440;
  const quality = options.quality ?? 0.82;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Unable to initialize canvas for image compression.");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  let blob = await encode("image/webp");
  let mimeType = "image/webp";
  let extension = "webp";

  if (!blob || blob.type !== "image/webp") {
    blob = await encode("image/jpeg");
    mimeType = "image/jpeg";
    extension = "jpg";
  }

  if (!blob) {
    throw new Error("Image compression failed.");
  }

  return { blob, width, height, mimeType, extension };
}
