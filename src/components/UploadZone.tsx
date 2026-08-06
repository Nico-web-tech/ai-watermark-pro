import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";

const MAX_TOTAL_BYTES = 500 * 1024 * 1024;

export function UploadZone({
  onFiles,
  currentBytes,
}: {
  onFiles: (files: File[]) => void;
  currentBytes: number;
}) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length) onFiles(accepted);
    },
    [onFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    multiple: true,
  });

  const usedPct = Math.min(100, (currentBytes / MAX_TOTAL_BYTES) * 100);

  return (
    <div
      {...getRootProps()}
      role="button"
      tabIndex={0}
      aria-label="Bilder hochladen: Dateien hierher ziehen oder klicken zum Auswählen"
      className={`group cursor-pointer rounded-lg border border-dashed p-8 text-center transition-all duration-200 ${
        isDragActive
          ? "border-primary bg-primary/10 shadow-glow"
          : "border-border bg-card hover:border-primary/60 hover:bg-accent/40"
      }`}
    >
      <input {...getInputProps()} aria-hidden="true" />
      <UploadCloud
        className={`mx-auto h-10 w-10 transition-transform duration-200 ${
          isDragActive ? "scale-110 text-primary" : "text-muted-foreground group-hover:text-primary"
        }`}
        aria-hidden="true"
      />
      <p className="mt-4 text-base font-semibold">
        {isDragActive ? "Jetzt loslassen" : "Bilder hierher ziehen"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        oder klicken zum Auswählen · JPG, PNG, WebP · 100+ Bilder möglich
      </p>
      <div className="mx-auto mt-5 max-w-xs">
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${usedPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {(currentBytes / 1024 / 1024).toFixed(1)} MB von 500 MB genutzt
        </p>
      </div>
    </div>
  );
}

export { MAX_TOTAL_BYTES };
