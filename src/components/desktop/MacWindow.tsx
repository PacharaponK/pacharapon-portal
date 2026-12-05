import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import {
  clampWindowPosition,
  type ViewportBounds,
  type WindowRecord,
} from '../../state/windowManager';

interface MacWindowProps {
  windowRecord: WindowRecord;
  isFocused: boolean;
  bounds: ViewportBounds;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleExpand: () => void;
  onMove: (x: number, y: number) => void;
  children: ReactNode;
}

export function MacWindow({
  windowRecord,
  isFocused,
  bounds,
  onFocus,
  onClose,
  onMinimize,
  onToggleExpand,
  onMove,
  children,
}: MacWindowProps) {
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  if (windowRecord.minimized) {
    return null;
  }

  const handleTitlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) {
      return;
    }

    onFocus();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: windowRecord.x,
      originY: windowRecord.y,
    };
  };

  const handleTitlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const next = clampWindowPosition(
      drag.originX + (event.clientX - drag.startX),
      drag.originY + (event.clientY - drag.startY),
      windowRecord.width,
      bounds,
    );
    onMove(next.x, next.y);
  };

  const handleTitlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  return (
    <section
      role="dialog"
      aria-label={windowRecord.title}
      onPointerDown={onFocus}
      style={{
        left: windowRecord.x,
        top: windowRecord.y,
        width: windowRecord.width,
        zIndex: windowRecord.zIndex,
      }}
      className={`mac-glass fixed overflow-hidden rounded-[22px] transition-shadow ${
        isFocused ? 'ring-1 ring-white/30' : 'opacity-95 ring-1 ring-white/12'
      }`}
    >
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        className="flex h-10 cursor-grab items-center justify-between border-b border-white/15 bg-white/[0.06] px-3.5 select-none active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Close window"
            onClick={onClose}
            className="h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-black/20 transition hover:brightness-110"
          />
          <button
            type="button"
            aria-label="Minimize window"
            onClick={onMinimize}
            className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/20 transition hover:brightness-110"
          />
          <button
            type="button"
            aria-label="Expand window"
            onClick={onToggleExpand}
            className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-black/20 transition hover:brightness-110"
          />
        </div>

        <span className="truncate px-3 text-xs font-medium text-white/80">
          {windowRecord.title}
        </span>

        <div className="w-12" aria-hidden="true" />
      </div>

      <div className="max-h-[calc(100dvh-180px)] overflow-y-auto mac-scrollbar">
        {children}
      </div>
    </section>
  );
}
