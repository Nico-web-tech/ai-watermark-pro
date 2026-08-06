import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, Loader2 } from "lucide-react";
import type { ImageItem, WatermarkSettings } from "@/lib/watermark";
import { renderWatermarked, scaledDims } from "@/lib/watermark";
import { Button } from "@/components/ui/button";

export function LivePreview({
  item,
  settings,
  onPrev,
  onNext,
  index,
  total,
}: {
  item: ImageItem | null;
  settings: WatermarkSettings;
  onPrev: () => void;
  onNext: () => void;
  index: number;
  total: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    setRendering(true);
    const timer = window.setTimeout(() => {
      renderWatermarked(item, settings)
        .then((canvas) => {
          if (cancelled) return;
          const target = canvasRef.current;
          if (!target) return;
          target.width = canvas.width;
          target.height = canvas.height;
          target.getContext("2d")?.drawImage(canvas, 0, 0);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) setRendering(false);
        });
    }, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [item, settings]);

  const dims = item ? scaledDims(item, settings.scale) : null;

  return (
    <section className="panel p-5" aria-label="Live-Vorschau">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="truncate text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Live-Vorschau
        </h2>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7"
            onClick={onPrev}
            disabled={total < 2}
            aria-label="Vorheriges Bild"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <span className="min-w-14 text-center text-xs text-muted-foreground">
            {total ? `${index + 1} / ${total}` : "0 / 0"}
          </span>
          <Button
            size="icon"
            variant="secondary"
            className="h-7 w-7"
            onClick={onNext}
            disabled={total < 2}
            aria-label="Nächstes Bild"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="checkerboard relative mt-4 flex min-h-64 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary p-2">
        {item ? (
          <>
            <canvas
              ref={canvasRef}
              className="max-h-[26rem] w-auto max-w-full rounded-sm"
              aria-label={`Vorschau von ${item.name} mit Wasserzeichen`}
            />
            {rendering && (
              <span className="absolute right-3 top-3 rounded-md bg-background/80 p-1.5 backdrop-blur-sm">
                <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
              </span>
            )}
          </>
        ) : (
          <div className="py-14 text-center text-sm text-muted-foreground">
            <ImageOff className="mx-auto mb-3 h-8 w-8" aria-hidden="true" />
            Noch kein Bild ausgewählt
          </div>
        )}
      </div>

      {item && dims && (
        <p className="mt-3 truncate text-xs text-muted-foreground">
          {item.name} · {item.ratio} · {dims.width}×{dims.height} px
        </p>
      )}
    </section>
  );
}
