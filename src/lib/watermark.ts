export type WatermarkSettings = {
  text: string;
  fontSize: number;
  color: "white" | "black";
  margin: number;
  scale: number; // 1, 0.8, 0.6, 0.4, 0.2
};

export type ImageItem = {
  id: string;
  file: File;
  name: string;
  url: string;
  width: number;
  height: number;
  ratio: string;
};

export function aspectLabel(w: number, h: number): string {
  const known: [number, number, string][] = [
    [1, 1, "1:1"],
    [9, 16, "9:16"],
    [16, 9, "16:9"],
    [4, 5, "4:5"],
    [5, 4, "5:4"],
    [3, 2, "3:2"],
    [2, 3, "2:3"],
    [4, 3, "4:3"],
    [3, 4, "3:4"],
    [21, 9, "21:9"],
  ];
  const r = w / h;
  let best: [number, number, string] = known[0]!;
  let bestDiff = Infinity;
  for (const k of known) {
    const diff = Math.abs(r - k[0] / k[1]);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = k;
    }
  }
  if (bestDiff / r > 0.06) {
    const g = gcd(w, h);
    return `${Math.round(w / g)}:${Math.round(h / g)}`;
  }
  return best[2];
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function scaledDims(item: { width: number; height: number }, scale: number) {
  return {
    width: Math.max(1, Math.round(item.width * scale)),
    height: Math.max(1, Math.round(item.height * scale)),
  };
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Bild konnte nicht geladen werden"));
    img.src = url;
  });
}

export async function renderWatermarked(
  item: ImageItem,
  settings: WatermarkSettings,
): Promise<HTMLCanvasElement> {
  const img = await loadImage(item.url);
  const { width, height } = scaledDims(item, settings.scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas nicht verfügbar");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, width, height);

  const text = settings.text.trim();
  if (text) {
    const factor = settings.scale;
    const fontSize = Math.max(1, settings.fontSize * factor);
    const margin = settings.margin * factor;
    ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = settings.color === "white" ? "#ffffff" : "#000000";
    ctx.shadowColor =
      settings.color === "white" ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.55)";
    ctx.shadowBlur = Math.max(2, fontSize * 0.18);
    ctx.fillText(text, width - margin, height - margin);
    ctx.shadowBlur = 0;
  }
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, mime: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export fehlgeschlagen"))),
      mime,
      mime === "image/jpeg" ? 0.92 : undefined,
    );
  });
}

export function outputMime(file: File): string {
  if (file.type === "image/png") return "image/png";
  if (file.type === "image/webp") return "image/webp";
  return "image/jpeg";
}

export function outputName(name: string, mime: string): string {
  const base = name.replace(/\.[^.]+$/, "");
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  return `${base}_wasserzeichen.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
