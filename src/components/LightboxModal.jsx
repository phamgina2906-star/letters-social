import { useEffect } from "react";

function LightboxModal({ lightbox, onClose, onChangeIndex }) {
  const images = lightbox?.images || [];
  const index = lightbox?.index ?? 0;
  const caption = lightbox?.caption || "";
  const total = images.length;

  useEffect(() => {
    if (!lightbox) return undefined;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" && total > 1) {
        onChangeIndex((index + 1) % total);
      } else if (e.key === "ArrowLeft" && total > 1) {
        onChangeIndex((index - 1 + total) % total);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightbox, index, total, onClose, onChangeIndex]);

  if (!lightbox || total === 0) return null;

  const currentImage = images[index] || images[0];

  return (
    <div
      className="modal-backdrop lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh phóng to"
      onClick={onClose}
    >
      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Đóng xem ảnh"
        >
          ×
        </button>

        {total > 1 && (
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            onClick={() => onChangeIndex((index - 1 + total) % total)}
            aria-label="Ảnh trước"
          >
            ‹
          </button>
        )}

        <img
          src={currentImage}
          alt={caption || `Hình ảnh ${index + 1}`}
          className="lightbox-img"
        />

        {total > 1 && (
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            onClick={() => onChangeIndex((index + 1) % total)}
            aria-label="Ảnh tiếp theo"
          >
            ›
          </button>
        )}

        <div className="lightbox-footer">
          {caption && <p className="lightbox-caption">{caption}</p>}
          {total > 1 && (
            <span className="lightbox-counter">
              {index + 1} / {total}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default LightboxModal;
