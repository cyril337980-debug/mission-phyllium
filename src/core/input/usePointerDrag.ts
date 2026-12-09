import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export interface DragGhostPosition {
  x: number;
  y: number;
}

export interface UsePointerDragOptions<TId extends string = string> {
  disabled?: boolean;
  onDrop: (itemId: TId, zoneId: string) => void;
}

const DRAG_THRESHOLD_PX = 8;

function findDropZoneAt(clientX: number, clientY: number): string | null {
  if (typeof document === 'undefined' || typeof document.elementsFromPoint !== 'function') {
    return null;
  }
  const elements = document.elementsFromPoint(clientX, clientY);
  for (const el of elements) {
    if (el instanceof HTMLElement) {
      const zone = el.closest('[data-drop-zone]');
      if (zone instanceof HTMLElement && zone.dataset.dropZone) {
        return zone.dataset.dropZone;
      }
    }
  }
  return null;
}

/**
 * Moteur de glisser-déposer basé sur les Pointer Events (souris, tactile, stylet).
 * Préserve les clics/taps simples grâce à un seuil de déplacement de 8 px.
 * À associer systématiquement à une alternative clic/tap + clavier.
 */
export function usePointerDrag<TId extends string = string>({
  disabled = false,
  onDrop,
}: UsePointerDragOptions<TId>) {
  const [draggingId, setDraggingId] = useState<TId | null>(null);
  const [ghostPos, setGhostPos] = useState<DragGhostPosition | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  const pendingRef = useRef<{
    itemId: TId;
    pointerId: number;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  const onDropRef = useRef(onDrop);
  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMove = (event: PointerEvent) => {
      const pending = pendingRef.current;
      if (!pending || event.pointerId !== pending.pointerId) return;

      const dx = event.clientX - pending.startX;
      const dy = event.clientY - pending.startY;
      if (!pending.active && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        pending.active = true;
        setDraggingId(pending.itemId);
      }
      if (pending.active) {
        setGhostPos({ x: event.clientX, y: event.clientY });
        setHoveredZone(findDropZoneAt(event.clientX, event.clientY));
      }
    };

    const handleEnd = (event: PointerEvent) => {
      const pending = pendingRef.current;
      if (!pending || event.pointerId !== pending.pointerId) return;
      pendingRef.current = null;

      if (pending.active) {
        const zoneId = findDropZoneAt(event.clientX, event.clientY);
        setDraggingId(null);
        setGhostPos(null);
        setHoveredZone(null);
        if (zoneId) {
          onDropRef.current(pending.itemId, zoneId);
        }
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, []);

  const getDragHandlers = useCallback(
    (itemId: TId) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        if (disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
        pendingRef.current = {
          itemId,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          active: false,
        };
      },
    }),
    [disabled],
  );

  return {
    draggingId,
    ghostPos,
    hoveredZone,
    getDragHandlers,
  };
}
