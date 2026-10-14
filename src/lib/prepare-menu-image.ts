const MAX_EDGE = 640;
const WEBP_QUALITY = 0.82;

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

export async function prepareMenuImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Yalnızca görsel dosyası yükleyebilirsiniz.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Görsel okunamadı. JPG, PNG veya WebP deneyin.");
  }

  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Görsel hazırlanamadı.");
    context.drawImage(bitmap, 0, 0, width, height);

    const webp = await canvasToBlob(canvas, "image/webp", WEBP_QUALITY);
    if (webp) return new File([webp], "menu.webp", { type: "image/webp" });

    const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.86);
    if (!jpeg) throw new Error("Görsel hazırlanamadı.");
    return new File([jpeg], "menu.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
