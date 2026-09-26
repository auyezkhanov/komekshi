"use client";

import { useState } from "react";
import { IconX } from "@tabler/icons-react";
import { photoUrl } from "@/lib/photoUrl";
import { Modal } from "./Modal";

export default function WorkGallery({ photoIds, masterName }: { photoIds: string[]; masterName: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openIndex = openId ? photoIds.indexOf(openId) + 1 : 0;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photoIds.map((id, i) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => setOpenId(id)}
              className="group block aspect-square w-full overflow-hidden rounded-xl bg-ink-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              aria-label={`Открыть фото работы ${i + 1} из ${photoIds.length}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- see Avatar.tsx */}
              <img
                src={photoUrl(id)}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <Modal open={openId !== null} onClose={() => setOpenId(null)} titleId="work-photo-title" size="lg">
        <div className="flex items-center justify-between">
          <p id="work-photo-title" className="text-sm font-medium text-ink-700">
            {masterName} · фото {openIndex} из {photoIds.length}
          </p>
          <button
            type="button"
            onClick={() => setOpenId(null)}
            aria-label="Закрыть"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <IconX size={20} stroke={2} />
          </button>
        </div>
        {openId && (
          // eslint-disable-next-line @next/next/no-img-element -- see Avatar.tsx
          <img src={photoUrl(openId)} alt={`Работа мастера ${masterName}`} className="mt-3 max-h-[70vh] w-full rounded-xl object-contain" />
        )}
      </Modal>
    </>
  );
}
