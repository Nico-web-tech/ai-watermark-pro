import type { ImageItem, WatermarkSettings } from "@/lib/watermark";
import { scaledDims } from "@/lib/watermark";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Sun, Moon, MapPin } from "lucide-react";

const SCALES = [0.2, 0.4, 0.6, 0.8, 1];

export function SettingsPanel({
  settings,
  onChange,
  selected,
}: {
  settings: WatermarkSettings;
  onChange: (patch: Partial<WatermarkSettings>) => void;
  selected: ImageItem | null;
}) {
  const scaleIndex = SCALES.indexOf(settings.scale);
  const dims = selected ? scaledDims(selected, settings.scale) : null;

  return (
    <section className="panel p-5" aria-label="Wasserzeichen-Einstellungen">
      <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
        Einstellungen
      </h2>

      <div className="mt-5 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="wm-text">Wasserzeichen-Text</Label>
          <Input
            id="wm-text"
            value={settings.text}
            placeholder="KI-generiert"
            onChange={(e) => onChange({ text: e.target.value })}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="wm-size">Text-Größe</Label>
            <span className="text-sm font-semibold text-primary">{settings.fontSize} px</span>
          </div>
          <Slider
            id="wm-size"
            min={10}
            max={100}
            step={2}
            value={[settings.fontSize]}
            onValueChange={([v]) => onChange({ fontSize: v ?? settings.fontSize })}
            aria-label="Text-Größe in Pixel"
          />
        </div>

        <div className="space-y-3">
          <Label>Text-Farbe</Label>
          <div
            className="grid grid-cols-2 gap-2"
            role="group"
            aria-label="Text-Farbe auswählen"
          >
            <Button
              variant={settings.color === "white" ? "default" : "secondary"}
              onClick={() => onChange({ color: "white" })}
              aria-pressed={settings.color === "white"}
            >
              <Sun className="mr-2 h-4 w-4" aria-hidden="true" /> Weiß
            </Button>
            <Button
              variant={settings.color === "black" ? "default" : "secondary"}
              onClick={() => onChange({ color: "black" })}
              aria-pressed={settings.color === "black"}
            >
              <Moon className="mr-2 h-4 w-4" aria-hidden="true" /> Schwarz
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="wm-margin">Abstand vom Rand</Label>
            <span className="text-sm font-semibold text-primary">{settings.margin} px</span>
          </div>
          <Slider
            id="wm-margin"
            min={10}
            max={200}
            step={10}
            value={[settings.margin]}
            onValueChange={([v]) => onChange({ margin: v ?? settings.margin })}
            aria-label="Abstand vom Rand in Pixel"
          />
        </div>

        <div className="space-y-2">
          <Label>Position</Label>
          <div className="flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            Rechts unten
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="wm-scale">Bildgröße skalieren</Label>
            <span className="text-sm font-semibold text-primary">
              {Math.round(settings.scale * 100)} %
            </span>
          </div>
          <Slider
            id="wm-scale"
            min={0}
            max={4}
            step={1}
            value={[scaleIndex < 0 ? 4 : scaleIndex]}
            onValueChange={([v]) => onChange({ scale: SCALES[v ?? 4] ?? 1 })}
            aria-label="Bildgröße in Prozent"
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            {SCALES.map((s) => (
              <span key={s}>{Math.round(s * 100)}%</span>
            ))}
          </div>
          {selected && dims ? (
            <p className="rounded-md bg-secondary px-3 py-2 text-xs text-muted-foreground">
              {selected.width}×{selected.height} →{" "}
              <span className="font-semibold text-foreground">
                {dims.width}×{dims.height} px
              </span>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Bild auswählen, um neue Abmessungen zu sehen.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
