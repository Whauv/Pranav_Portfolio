import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

const CLIP_PATHS = [
  "polygon(25% 5%, 75% 5%, 95% 25%, 95% 75%, 75% 95%, 25% 95%, 5% 75%, 5% 25%)",
  "polygon(15% 0%, 85% 5%, 100% 50%, 80% 100%, 10% 95%, 0% 45%)",
  "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
  "polygon(50% 0%, 100% 35%, 85% 100%, 15% 100%, 0% 35%)",
  "polygon(20% 0%, 80% 8%, 100% 40%, 90% 90%, 50% 100%, 5% 80%, 0% 30%)",
  "polygon(10% 25%, 35% 0%, 75% 5%, 100% 35%, 95% 75%, 65% 100%, 20% 95%, 0% 60%)",
] as const;

import { PHOTOS } from "../content/profile";

interface GalleryItem {
  id: number;
  src: string;
  thumb: string;
  alt: string;
  caption?: string;
}

const GALLERY_ITEMS: GalleryItem[] = PHOTOS.map((photo, i) => ({
  id: i + 1,
  src: `/photos/${photo.name}.webp`,
  thumb: `/photos/${photo.name}@sm.webp`,
  alt: photo.caption,
  caption: photo.caption,
}));

export function ClippedGallery() {
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const openPopup = useCallback((item: GalleryItem) => {
    setActiveItem(item);
    document.body.style.overflow = "hidden";
  }, []);

  const closePopup = useCallback(() => {
    setActiveItem(null);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => () => {
    document.body.style.overflow = "";
  }, []);

  // A modal with no keyboard exit is a trap, especially with the cursor hidden.
  useEffect(() => {
    if (!activeItem) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeItem, closePopup]);

  return (
    <>
      <div className="clipped-gallery">
        {GALLERY_ITEMS.map((item, i) => (
          <button
            key={item.id}
            className="clipped-gallery-item"
            onClick={() => openPopup(item)}
            data-cursor="hover"
            aria-label={`View: ${item.alt}`}
            style={{ "--clip": CLIP_PATHS[i % CLIP_PATHS.length] } as CSSProperties}
          >
            <div className="clipped-gallery-media">
              <img
                src={item.thumb}
                srcSet={`${item.thumb} 560w, ${item.src} 1400w`}
                sizes="(max-width: 640px) 45vw, 280px"
                alt={item.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            {item.caption ? <span className="clipped-gallery-caption">{item.caption}</span> : null}
          </button>
        ))}
      </div>

      {activeItem
        ? createPortal(
        <div
          className="clipped-popup-backdrop"
          onClick={closePopup}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
        >
          <div className="clipped-popup-content" onClick={(e) => e.stopPropagation()}>
            <img src={activeItem.src} alt={activeItem.alt} className="clipped-popup-img" />
            {activeItem.caption ? <p className="clipped-popup-caption">{activeItem.caption}</p> : null}
            <button
              className="clipped-popup-close"
              onClick={closePopup}
              aria-label="Close image"
              type="button"
              autoFocus
              data-cursor="hover"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}
