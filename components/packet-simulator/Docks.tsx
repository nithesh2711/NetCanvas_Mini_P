"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent as RPE, type ReactNode } from "react";

interface ResizeOpts {
  axis: "x" | "y";
  /** +1 if dragging toward +axis grows the panel, -1 if it shrinks it. */
  dir: 1 | -1;
  size: number;
  min: number;
  max: number;
  open: boolean;
  setSize: (n: number) => void;
  setOpen: (b: boolean) => void;
  setDragging: (b: boolean) => void;
}

/** Click toggles; dragging resizes (and collapses/opens when dragged past the minimum). */
function useDockResize(o: ResizeOpts) {
  const st = useRef<{ pos: number; base: number; moved: boolean } | null>(null);

  const onPointerDown = (e: RPE<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    st.current = {
      pos: o.axis === "y" ? e.clientY : e.clientX,
      base: o.open ? o.size : 0,
      moved: false,
    };
  };
  const onPointerMove = (e: RPE<HTMLElement>) => {
    const s = st.current;
    if (!s) return;
    const delta = (o.axis === "y" ? e.clientY : e.clientX) - s.pos;
    if (!s.moved && Math.abs(delta) < 4) return;
    if (!s.moved) {
      s.moved = true;
      o.setDragging(true);
    }
    const next = s.base + o.dir * delta;
    if (next < o.min * 0.6) {
      o.setOpen(false);
    } else {
      o.setOpen(true);
      o.setSize(Math.min(o.max, Math.max(o.min, next)));
    }
  };
  const onPointerUp = (e: RPE<HTMLElement>) => {
    const s = st.current;
    st.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    if (!s) return;
    if (s.moved) o.setDragging(false);
    else o.setOpen(!o.open);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      o.setOpen(!o.open);
    }
  };
  return { onPointerDown, onPointerMove, onPointerUp, onKeyDown };
}

export function BottomDock(props: {
  open: boolean;
  setOpen: (b: boolean) => void;
  height: number;
  setHeight: (n: number) => void;
  maxHeight: number;
  children: ReactNode;
}) {
  const { open, setOpen, height, setHeight, maxHeight, children } = props;
  const [dragging, setDragging] = useState(false);
  const h = Math.min(height, maxHeight);
  const handlers = useDockResize({
    axis: "y",
    dir: -1,
    size: h,
    min: 150,
    max: maxHeight,
    open,
    setSize: setHeight,
    setOpen,
    setDragging,
  });

  return (
    <section aria-label="Simulator controls" className="shrink-0">
      <div className="flex h-6 items-end justify-center border-b border-[var(--nc-border)]">
        <div
          role="button"
          tabIndex={0}
          aria-expanded={open}
          aria-label="Expand or collapse the bottom panels. Drag to resize."
          title="Click to expand or collapse. Drag to resize."
          {...handlers}
          className="nc-focus -mb-px flex h-6 w-28 cursor-ns-resize touch-none select-none items-center justify-center gap-2 rounded-t-xl border border-b-0 border-[var(--nc-border)] bg-[var(--nc-surface)] text-[var(--nc-muted)] hover:text-[var(--nc-accent)]"
        >
          <span className="h-1 w-6 rounded bg-[var(--nc-border)]" />
          <span className="text-xs leading-none">{open ? "⌄" : "⌃"}</span>
        </div>
      </div>
      <div
        style={{
          height: open ? h : 0,
          transition: dragging ? "none" : "height 200ms ease",
        }}
        className="overflow-hidden"
      >
        <div className="h-full overflow-x-auto pt-2">
          <div className="grid h-full min-w-[700px] grid-cols-2 gap-2">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function SideDock(props: {
  side: "left" | "right";
  open: boolean;
  setOpen: (b: boolean) => void;
  width: number;
  setWidth: (n: number) => void;
  children: ReactNode;
}) {
  const { side, open, setOpen, width, setWidth, children } = props;
  const [dragging, setDragging] = useState(false);
  const handlers = useDockResize({
    axis: "x",
    dir: side === "left" ? 1 : -1,
    size: width,
    min: 210,
    max: 520,
    open,
    setSize: setWidth,
    setOpen,
    setDragging,
  });
  const chevron = side === "left" ? (open ? "‹" : "›") : open ? "›" : "‹";

  const handle = (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label={`Expand or collapse the ${side} information panel. Drag to resize.`}
      title="Click to expand or collapse. Drag to resize."
      {...handlers}
      className="nc-focus flex w-4 shrink-0 cursor-col-resize touch-none select-none items-center justify-center bg-[var(--nc-surface-2)] text-[var(--nc-muted)] hover:text-[var(--nc-accent)]"
    >
      <span className="text-sm leading-none">{chevron}</span>
    </div>
  );
  const content = (
    <div
      style={{ width: open ? width : 0, transition: dragging ? "none" : "width 200ms ease" }}
      className="min-h-0 overflow-hidden"
    >
      <div style={{ width }} className="h-full overflow-y-auto p-2">
        {children}
      </div>
    </div>
  );

  return (
    <aside
      aria-label={`${side === "left" ? "Left" : "Right"} information panel`}
      className="flex min-h-0 shrink-0 overflow-hidden rounded-xl border border-[var(--nc-border)] bg-[var(--nc-surface)]"
    >
      {side === "left" ? (
        <>
          {content}
          {handle}
        </>
      ) : (
        <>
          {handle}
          {content}
        </>
      )}
    </aside>
  );
}