import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import Magnet from "./Magnet/Magnet";
import { NAV_ITEMS, isNavItemActive } from "../Utils/navigation";

const DRAG_THRESHOLD = 6;

export default function FloatingNavButton({ activeTab, onChangeTab }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  const floatRef = useRef(null);
  const quickXRef = useRef(null);
  const quickYRef = useRef(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const dragStateRef = useRef({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    baseRect: null,
  });

  const current =
    NAV_ITEMS.find((n) =>
      activeTab ? n.id === activeTab : isNavItemActive(n.path, location.pathname),
    ) ?? NAV_ITEMS[0];

  useEffect(() => {
    const el = floatRef.current;
    if (!el) return;
    quickXRef.current = gsap.quickTo(el, "x", {
      duration: 0.35,
      ease: "power3.out",
    });
    quickYRef.current = gsap.quickTo(el, "y", {
      duration: 0.35,
      ease: "power3.out",
    });
    return () => {
      gsap.killTweensOf(el);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    const el = floatRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: offsetRef.current.x,
      originY: offsetRef.current.y,
      baseRect: {
        left: rect.left - offsetRef.current.x,
        top: rect.top - offsetRef.current.y,
        width: rect.width,
        height: rect.height,
      },
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

    if (!drag.moved) {
      drag.moved = true;
      setDragging(true);
      setMenuOpen(false);
    }

    const margin = 8;
    const { left, top, width, height } = drag.baseRect;
    const minX = margin - left;
    const maxX = window.innerWidth - margin - width - left;
    const minY = margin - top;
    const maxY = window.innerHeight - margin - height - top;

    const nextX = Math.max(minX, Math.min(maxX, drag.originX + dx));
    const nextY = Math.max(minY, Math.min(maxY, drag.originY + dy));

    offsetRef.current = { x: nextX, y: nextY };
    quickXRef.current?.(nextX);
    quickYRef.current?.(nextY);
  };

  const endDrag = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (drag.moved) {
      setDragging(false);
    }
  };

  const handleButtonClick = () => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setMenuOpen((v) => !v);
  };

  const handleDoubleClick = () => {
    if (offsetRef.current.x === 0 && offsetRef.current.y === 0) return;
    offsetRef.current = { x: 0, y: 0 };
    quickXRef.current?.(0);
    quickYRef.current?.(0);
  };

  const handleSelectItem = (item) => {
    setMenuOpen(false);
    if (onChangeTab) {
      onChangeTab(item.id);
    } else if (location.pathname !== item.path) {
      navigate(item.path);
    }
  };

  return (
    <div ref={floatRef} className="relative z-50 will-change-transform">
      <Magnet padding={56} magnetStrength={4} disabled={dragging || menuOpen}>
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={handleButtonClick}
          onDoubleClick={handleDoubleClick}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title="Click to switch screens · Drag to float · Double-click to reset"
          className={`h-9 px-4 rounded-full border flex items-center text-sm font-medium leading-none select-none touch-none active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ${
            dragging
              ? "bg-primary text-white border-primary shadow-modal cursor-grabbing"
              : menuOpen
                ? "bg-primary text-white border-primary cursor-pointer"
                : "bg-card border-border-default text-text-primary hover:border-primary hover:text-brand cursor-grab"
          }`}
        >
          <span>{current.label}</span>
        </button>
      </Magnet>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="menu"
            className="absolute right-0 top-full mt-2 z-40 w-56 max-w-[calc(100vw-2rem)] origin-top-right bg-bg-cool border border-border-default rounded-xl shadow-modal p-1 animate-dropdown"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelectItem(item)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium leading-none transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-text-primary hover:bg-primary-fade hover:text-brand"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
