import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';

export default function Lightbox({ images, index, onClose, onIndexChange }) {
  const returnFocusRef = useRef(null);
  const total = images?.length || 0;
  const current = total ? images[index] : null;

  const next = useCallback(() => {
    if (!total) return;
    onIndexChange((index + 1) % total);
  }, [index, total, onIndexChange]);

  const previous = useCallback(() => {
    if (!total) return;
    onIndexChange((index - 1 + total) % total);
  }, [index, total, onIndexChange]);

  useEffect(() => {
    if (!current) return undefined;

    returnFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      returnFocusRef.current?.focus?.();
    };
  }, [current, next, previous, onClose]);

  if (!current) return null;

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer">
      <div className="lightbox__bar">
        <span>
          Plate {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <button type="button" className="icon-btn icon-btn--on-dark" onClick={onClose} aria-label="Close viewer">
          <Icon name="close" />
        </button>
      </div>
      <div className="lightbox__stage">
        {total > 1 && (
          <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={previous} aria-label="Previous photo">
            <Icon name="arrowLeft" />
          </button>
        )}
        <img src={current.url} alt={current.alt || current.caption || 'Hotel photograph'} />
        {total > 1 && (
          <button type="button" className="lightbox__nav lightbox__nav--next" onClick={next} aria-label="Next photo">
            <Icon name="arrowRight" />
          </button>
        )}
      </div>
      <div className="lightbox__foot">{current.caption || current.alt || 'Green Hilton Hotel'}</div>
    </div>,
    document.body
  );
}
