import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import { Download, Images, Sparkles, SunMoon, Trash2, Loader2 } from "lucide-react";

import { UploadZone, MAX_TOTAL_BYTES } from "@/components/UploadZone";
import { ImageGrid } from "@/components/ImageGrid";
import { SettingsPanel } from "@/components/SettingsPanel";
import { LivePreview } from "@/components/LivePreview";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  aspectLabel,
  canvasToBlob,
  outputMime,
  outputName,
  renderWatermarked,
  type ImageItem,
  type WatermarkSettings,
} from "@/lib/watermark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KI-Wasserzeichen Batch Tool – Bilder massenhaft kennzeichnen" },
      {
        name: "description",
        content:
          "Hunderte KI-generierte Bilder im Browser mit rechtssicherem Hinweis-Text versehen, skalieren und als ZIP exportieren. Ohne Upload auf Server.",
      },
      { property: "og:title", content: "KI-Wasserzeichen Batch Tool – Bilder massenhaft kennzeichnen" },
      {
        property: "og:description",
        content:
          "Hunderte KI-generierte Bilder im Browser mit rechtssicherem Hinweis-Text versehen, skalieren und als ZIP exportieren. Ohne Upload auf Server.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [settings, setSettings] = useState<WatermarkSettings>({
    text: "KI-generiert",
    fontSize: 32,
    color: "white",
    margin: 40,
    scale: 1,
  });
  const [progress, setProgress] = useState<number | null>(null);
  const [light, setLight] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
  }, [light]);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      urlsRef.current = [];
    };
  }, []);

  const totalBytes = useMemo(
    () => items.reduce((sum, item) => sum + item.file.size, 0),
    [items],
  );

  const handleFiles = useCallback(
    async (files: File[]) => {
      let running = totalBytes;
      const accepted: ImageItem[] = [];
      let skipped = 0;

      for (const file of files) {
        if (running + file.size > MAX_TOTAL_BYTES) {
          skipped++;
          continue;
        }
        const url = URL.createObjectURL(file);
        try {
          const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
            img.onerror = () => reject(new Error("fail"));
            img.src = url;
          });
          urlsRef.current.push(url);
          running += file.size;
          accepted.push({
            id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
            file,
            name: file.name,
            url,
            width: dims.w,
            height: dims.h,
            ratio: aspectLabel(dims.w, dims.h),
          });
        } catch {
          URL.revokeObjectURL(url);
          skipped++;
        }
      }

      if (accepted.length) {
        setItems((prev) => [...prev, ...accepted]);
        setSelectedId((prev) => prev ?? accepted[0]!.id);
        toast.success(`${accepted.length} Bild(er) hinzugefügt`);
      }
      if (skipped) {
        toast.error(`${skipped} Datei(en) übersprungen (Limit 500 MB oder ungültig)`);
      }
    },
    [totalBytes],
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        urlsRef.current = urlsRef.current.filter((u) => u !== target.url);
      }
      const next = prev.filter((i) => i.id !== id);
      setSelectedId((cur) => (cur === id ? (next[0]?.id ?? null) : cur));
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setItems([]);
    setSelectedId(null);
    toast.success("Alle Bilder entfernt");
  }, []);

  const selected = items.find((i) => i.id === selectedId) ?? null;
  const selectedIndex = selected ? items.findIndex((i) => i.id === selected.id) : -1;

  const step = useCallback(
    (delta: number) => {
      if (!items.length) return;
      const base = selectedIndex < 0 ? 0 : selectedIndex;
      const next = (base + delta + items.length) % items.length;
      setSelectedId(items[next]!.id);
    },
    [items, selectedIndex],
  );

  const downloadSingle = useCallback(
    async (item: ImageItem) => {
      try {
        const canvas = await renderWatermarked(item, settings);
        const mime = outputMime(item.file);
        const blob = await canvasToBlob(canvas, mime);
        saveAs(blob, outputName(item.name, mime));
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        toast.error(`${item.name} konnte nicht exportiert werden`);
      }
    },
    [settings],
  );

  const exportAll = useCallback(async () => {
    if (!items.length || progress !== null) return;
    setProgress(0);
    const zip = new JSZip();
    let failed = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      try {
        const canvas = await renderWatermarked(item, settings);
        const mime = outputMime(item.file);
        const blob = await canvasToBlob(canvas, mime);
        zip.file(outputName(item.name, mime), blob);
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        failed++;
      }
      setProgress(Math.round(((i + 1) / items.length) * 100));
      // yield to the browser so 100+ images don't freeze the UI
      await new Promise((r) => setTimeout(r, 0));
    }

    try {
      const archive = await zip.generateAsync({ type: "blob" });
      saveAs(archive, `ki-wasserzeichen-${new Date().toISOString().slice(0, 10)}.zip`);
      toast.success(
        failed
          ? `ZIP erstellt · ${items.length - failed} Bilder, ${failed} fehlgeschlagen`
          : `ZIP mit ${items.length} Bildern heruntergeladen`,
      );
    } catch {
      toast.error("ZIP-Erstellung fehlgeschlagen");
    } finally {
      setProgress(null);
    }
  }, [items, settings, progress]);

  const busy = progress !== null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
            </span>
            <h1 className="truncate text-base font-extrabold tracking-tight sm:text-lg">
              KI-Wasserzeichen Batch Tool
            </h1>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setLight((v) => !v)}
            aria-label={light ? "Dunklen Modus aktivieren" : "Hellen Modus aktivieren"}
          >
            <SunMoon className="mr-2 h-4 w-4" aria-hidden="true" />
            {light ? "Dark" : "Light"}
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="space-y-5">
            <UploadZone onFiles={handleFiles} currentBytes={totalBytes} />

            {items.length > 0 ? (
              <div className="space-y-3">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <h2 className="flex min-w-0 items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    <Images className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{items.length} Bilder</span>
                  </h2>
                  <Button variant="ghost" size="sm" onClick={clearAll} disabled={busy}>
                    <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                    Alle entfernen
                  </Button>
                </div>
                <ImageGrid
                  items={items}
                  selectedId={selectedId}
                  scale={settings.scale}
                  onSelect={setSelectedId}
                  onRemove={removeItem}
                  onDownload={downloadSingle}
                />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Alle Bilder werden ausschließlich lokal im Browser verarbeitet – kein Upload,
                kein Server, keine Datenweitergabe.
              </p>
            )}
          </div>

          <div className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <SettingsPanel
              settings={settings}
              onChange={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
              selected={selected}
            />
            <LivePreview
              item={selected}
              settings={settings}
              onPrev={() => step(-1)}
              onNext={() => step(1)}
              index={selectedIndex < 0 ? 0 : selectedIndex}
              total={items.length}
            />
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 z-20 border-t border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6">
          {busy && (
            <div className="mb-3">
              <Progress value={progress ?? 0} aria-label="Verarbeitungsfortschritt" />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Verarbeite Bilder … {progress}%
              </p>
            </div>
          )}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <p className="min-w-0 truncate text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{items.length}</span> Bilder ·{" "}
              {(totalBytes / 1024 / 1024).toFixed(1)} MB ·{" "}
              {busy ? "Verarbeitung läuft" : "Bereit"}
            </p>
            <Button
              onClick={exportAll}
              disabled={!items.length || busy}
              className="shrink-0 bg-success text-success-foreground hover:bg-success/90"
            >
              {busy ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              )}
              Alle Bilder exportieren
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
