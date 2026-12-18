/**
 * Compressor de imagens leve no navegador (Canvas -> WebP / JPEG)
 * Reduz fotos grandes de celular (3MB–10MB) para ~60KB–180KB antes do upload,
 * economizando armazenamento e garantindo carregamento rápido em redes 3G/4G.
 */

export interface CompressedImageResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  savingsPercent: number;
  width: number;
  height: number;
  mimeType: string;
}

export interface CompressOptions {
  maxDimension?: number;
  targetMaxBytes?: number;
  initialQuality?: number;
  minQuality?: number;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Não foi possível ler a imagem selecionada."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function drawResized(
  img: HTMLImageElement,
  maxDimension: number,
  fillWhiteBackground: boolean
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  const longest = Math.max(origW, origH, 1);
  const scale = longest > maxDimension ? maxDimension / longest : 1;
  const width = Math.max(1, Math.round(origW * scale));
  const height = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto Canvas indisponível no navegador.");
  }

  if (fillWhiteBackground) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, width, height);

  return { canvas, width, height };
}

export async function compressImageFile(
  file: File,
  options: CompressOptions = {}
): Promise<CompressedImageResult> {
  const {
    maxDimension = 1200,
    targetMaxBytes = 180 * 1024, // ~180 KB alvo ideal para 3G/4G
    initialQuality = 0.78,
    minQuality = 0.45,
  } = options;

  const img = await loadImageElement(file);

  // Testa suporte a WebP (mais leve e preserva transparência)
  let rendered = drawResized(img, maxDimension, false);
  let preferredMime = "image/webp";
  let blob = await canvasToBlob(rendered.canvas, preferredMime, initialQuality);

  // Fallback para JPEG caso o navegador não codifique WebP
  if (!blob || blob.type !== "image/webp") {
    preferredMime = "image/jpeg";
    rendered = drawResized(img, maxDimension, true);
    blob = await canvasToBlob(rendered.canvas, preferredMime, initialQuality);
  }

  if (!blob) {
    throw new Error("Falha ao comprimir a imagem.");
  }

  // Reduz qualidade gradualmente se ainda estiver acima do peso alvo
  let quality = initialQuality;
  while (blob.size > targetMaxBytes && quality > minQuality) {
    quality = Math.max(minQuality, Number((quality - 0.1).toFixed(2)));
    const nextBlob = await canvasToBlob(
      rendered.canvas,
      preferredMime,
      quality
    );
    if (nextBlob) {
      blob = nextBlob;
    } else {
      break;
    }
  }

  // Último ajuste de resolução para imagens muito detalhadas que ainda excedam o alvo
  if (blob.size > targetMaxBytes && maxDimension > 900) {
    rendered = drawResized(img, 900, preferredMime === "image/jpeg");
    const smallerBlob = await canvasToBlob(
      rendered.canvas,
      preferredMime,
      Math.max(minQuality, 0.65)
    );
    if (smallerBlob && smallerBlob.size < blob.size) {
      blob = smallerBlob;
    }
  }

  const ext = preferredMime === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "foto";
  const compressedFile = new File([blob], `${baseName}.${ext}`, {
    type: preferredMime,
    lastModified: Date.now(),
  });

  // Se o arquivo original já era minúsculo e menor que o recomprimido (ex: webp já otimizado), mantém o menor
  const finalFile =
    compressedFile.size <= file.size ||
    !["image/webp", "image/jpeg", "image/png"].includes(file.type)
      ? compressedFile
      : file;

  const savingsPercent =
    file.size > 0
      ? Math.max(0, Math.round((1 - finalFile.size / file.size) * 100))
      : 0;

  return {
    file: finalFile,
    originalBytes: file.size,
    compressedBytes: finalFile.size,
    savingsPercent,
    width: rendered.width,
    height: rendered.height,
    mimeType: finalFile.type,
  };
}
