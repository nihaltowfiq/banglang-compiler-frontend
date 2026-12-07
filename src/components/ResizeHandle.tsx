import { useEffect, useRef, useState } from 'react';

interface ResizeHandleProps {
  /** 'vertical' = a vertical sash dragged left/right; 'horizontal' = a horizontal sash dragged up/down. */
  orientation: 'vertical' | 'horizontal';
  /** Called while dragging with the pointer position (clientX or clientY, matching the orientation). */
  onDrag: (clientPos: number) => void;
  /** Called for arrow-key presses: -1 = toward start (left/up), 1 = toward end (right/down). */
  onNudge: (direction: -1 | 1) => void;
  /** Called on double-click: restore the default size (like VS Code). */
  onReset: () => void;
  label: string;
}

/**
 * VS Code-style sash: a thin line with a wider invisible hit area, highlighted blue on hover/drag,
 * with a full-screen overlay while dragging so the editor can never swallow pointer events.
 */
export default function ResizeHandle({ orientation, onDrag, onNudge, onReset, label }: ResizeHandleProps) {
  const [dragging, setDragging] = useState(false);
  const isVertical = orientation === 'vertical';

  // Always call the latest callback from window listeners without re-subscribing.
  const onDragRef = useRef(onDrag);
  onDragRef.current = onDrag;
  const lastPressRef = useRef(0);
  const movedRef = useRef(false); // true once the current/last press turned into a drag

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      movedRef.current = true;
      onDragRef.current(isVertical ? e.clientX : e.clientY);
    };
    const stop = () => setDragging(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('blur', stop);
    };
  }, [dragging, isVertical]);

  const cursor = isVertical ? 'cursor-col-resize' : 'cursor-row-resize';

  return (
    <>
      <div
        role="separator"
        aria-orientation={isVertical ? 'vertical' : 'horizontal'}
        aria-label={label}
        title={`${label} — drag, double-click to reset`}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          // Detect a double press ourselves: the drag overlay appears under the cursor on the first press,
          // so the browser would never deliver a native dblclick to this element.
          const now = performance.now();
          if (!movedRef.current && now - lastPressRef.current < 350) {
            lastPressRef.current = 0;
            onReset();
            return;
          }
          movedRef.current = false;
          lastPressRef.current = now;
          setDragging(true);
        }}
        onKeyDown={(e) => {
          const back = isVertical ? 'ArrowLeft' : 'ArrowUp';
          const forward = isVertical ? 'ArrowRight' : 'ArrowDown';
          if (e.key === back) {
            e.preventDefault();
            onNudge(-1);
          } else if (e.key === forward) {
            e.preventDefault();
            onNudge(1);
          }
        }}
        className={`group relative z-20 shrink-0 touch-none select-none outline-none ${cursor} ${
          isVertical ? 'w-px bg-slate-800' : 'h-px bg-slate-800'
        }`}
      >
        {/* Wide invisible hit area (8px) centered on the 1px line */}
        <div className={`absolute ${isVertical ? '-inset-x-1 inset-y-0' : '-inset-y-1 inset-x-0'}`} />
        {/* Highlight line: appears after a short hover delay, like VS Code */}
        <div
          className={`pointer-events-none absolute transition-colors duration-100 ${
            isVertical ? '-inset-x-px inset-y-0' : '-inset-y-px inset-x-0'
          } ${
            dragging
              ? 'bg-[#007fd4]'
              : 'group-hover:bg-[#007fd4] group-hover:delay-200 group-focus-visible:bg-[#007fd4]'
          }`}
        />
      </div>

      {dragging && <div className={`fixed inset-0 z-50 select-none ${cursor}`} />}
    </>
  );
}
