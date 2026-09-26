"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { IconCamera, IconPhotoPlus } from "@tabler/icons-react";
import { uploadPhotoAction, type PhotoUploadState } from "@/lib/actions";
import { ErrorText } from "./ui";

const MAX_DIM = { avatar: 512, work: 1280 } as const;

// Phone photos are routinely 3–8 MB; downscale and re-encode in the browser
// so uploads are ~100 KB, fast on mobile data, and well under the server cap.
async function downscale(file: File, maxDim: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  // JPEG has no alpha: without a backdrop, transparent areas of a PNG/WebP
  // (e.g. a logo used as an avatar) would come out black.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/jpeg", 0.85)
  );
}

export default function PhotoUploader({ kind, label }: { kind: "avatar" | "work"; label: string }) {
  const [state, dispatch, pending] = useActionState(uploadPhotoAction, {} as PhotoUploadState);
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = pending || processing;

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLocalError(null);
    setProcessing(true);
    try {
      const blob = await downscale(file, MAX_DIM[kind]);
      const fd = new FormData();
      fd.set("kind", kind);
      fd.set("photo", blob, "photo.jpg");
      startTransition(() => dispatch(fd));
    } catch {
      setLocalError("Не удалось прочитать фото — попробуйте JPG или PNG");
    } finally {
      setProcessing(false);
    }
  }

  const Icon = kind === "avatar" ? IconCamera : IconPhotoPlus;

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label={label}
        data-photo-kind={kind}
        onChange={handleChange}
        disabled={busy}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-800 transition-colors hover:border-brand-400 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-60"
      >
        <Icon size={18} stroke={1.75} />
        {busy ? "Загружаем..." : label}
      </button>
      <ErrorText>{localError ?? state.error}</ErrorText>
    </div>
  );
}
