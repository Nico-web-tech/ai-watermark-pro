import { X, Download } from "lucide-react";
import type { ImageItem } from "@/lib/watermark";
import { formatBytes, scaledDims } from "@/lib/watermark";
import { Button } from "@/components/ui/button";

export function ImageGrid({
  items,
  selectedId,
  scale,
  onSelect,
  onRemove,
  onDownload,
}: {
  items: ImageItem[];
  selectedId: string | null;
  scale: number;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (item: ImageItem) => void;
}) {
  if (!items.length) return null;

  return (
    <ul
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      aria-label="Hochgeladene Bilder"
    >
      {items.map((item) => {
        const dims = scaledDims(item, scale);
        const active = item.id === selectedId;
        return (
          <li key={item.id}>
            <div
              role="button"
              tabIndex={0}
              aria-label={`${item.name} auswählen`}
              aria-current={active}
              onClick={() => onSelect(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(item.id);
                }
              }}
              className={`group relative w-full cursor-pointer overflow-hidden rounded-lg border bg-secondary text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? "border-primary shadow-glow" : "border-border hover:border-primary/50"
              }`}
            >
              <div className="checkerboard aspect-square w-full">
                <img
                  src={item.url}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="absolute left-2 top-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-sm">
                {item.ratio}
              </span>
              <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-6 w-6"
                  aria-label={`${item.name} einzeln herunterladen`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(item);
                  }}
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  className="h-6 w-6"
                  aria-label={`${item.name} entfernen`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(item.id);
                  }}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </Button>
              </div>
              <div className="border-t border-border bg-card px-2 py-1.5">
                <p className="truncate text-xs font-medium">{item.name}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {dims.width}×{dims.height} · {formatBytes(item.file.size)}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
