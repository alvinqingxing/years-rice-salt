import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { Minus, Plus, RotateCcw, Compass, X } from 'lucide-react';
import type { BookEra, Incarnation, SoulId } from '../data/types';
import {
  ALL_SOUL_ORDER,
  INCARNATIONS,
  SOULS,
  getBookByNumber,
  getIncarnationsForSoul,
} from '../data/atlasData';
import {
  ALTERNATE_POLITY_OVERLAYS,
  OCEAN_REGION_LABELS,
} from '../data/alternatePolities';
import {
  MAJOR_CITIES,
  POLITY_STYLES,
  getEraGeopolitics,
  type MajorCity,
} from '../data/geopoliticsData';
import { WORLD_COUNTRY_FEATURES } from '../data/worldGeo';
import { SoulGlyph } from './SoulGlyph';

interface WorldAtlasMapProps {
  currentBook: BookEra;
  visibleSouls: Set<SoulId>;
  selectedIncarnation: Incarnation | null;
  onSelectIncarnation: (inc: Incarnation) => void;
  showArcs: boolean;
  showLabels: boolean;
  showPastTrails: boolean;
  showBorders?: boolean;
  showCultural?: boolean;
  projectionMode: 'world' | 'pacific';
  compact?: boolean;
  disableAutoFocus?: boolean;
  maxAllowedBook?: number;
}

const WIDTH = 960;
const HEIGHT = 500;

type HoverTip =
  | { kind: 'incarnation'; inc: Incarnation; x: number; y: number }
  | { kind: 'city'; city: MajorCity; x: number; y: number };

interface PositionedIncarnation {
  inc: Incarnation;
  baseX: number;
  baseY: number;
  drawX: number;
  drawY: number;
  displaced: boolean;
}

function clampPan(x: number, y: number, z: number) {
  const maxPanX = 320 * Math.max(0.6, z - 0.5);
  const maxPanY = 210 * Math.max(0.6, z - 0.5);
  return {
    x: Math.max(-maxPanX, Math.min(maxPanX, x)),
    y: Math.max(-maxPanY, Math.min(maxPanY, y)),
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

function distanceDeg(a: [number, number], b: [number, number]): number {
  const dl = a[0] - b[0];
  const dlat = a[1] - b[1];
  return Math.hypot(dl, dlat);
}

export function WorldAtlasMap({
  currentBook,
  visibleSouls,
  selectedIncarnation,
  onSelectIncarnation,
  showArcs,
  showLabels,
  showPastTrails,
  showBorders = true,
  showCultural = true,
  projectionMode,
  compact = false,
  disableAutoFocus = false,
  maxAllowedBook = 10,
}: WorldAtlasMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const cameraRef = useRef({ zoom: 1, x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; startZoom: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [hoverTip, setHoverTip] = useState<HoverTip | null>(null);
  const [selectedCity, setSelectedCity] = useState<MajorCity | null>(null);

  useEffect(() => {
    cameraRef.current = { zoom, x: pan.x, y: pan.y };
  }, [zoom, pan]);

  const animateCameraTo = useCallback((targetZoom: number, targetX: number, targetY: number) => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const clampedZoom = Math.max(1, Math.min(4.2, +targetZoom.toFixed(2)));
    const clamped = clampPan(targetX, targetY, clampedZoom);

    if (prefersReducedMotion()) {
      setZoom(clampedZoom);
      setPan(clamped);
      return;
    }

    const start = { ...cameraRef.current };
    const startTime = performance.now();
    const duration = 380;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setZoom(+(start.zoom + (clampedZoom - start.zoom) * ease).toFixed(3));
      setPan({
        x: start.x + (clamped.x - start.x) * ease,
        y: start.y + (clamped.y - start.y) * ease,
      });
      if (t < 1) {
        animFrameRef.current = window.requestAnimationFrame(step);
      } else {
        setZoom(clampedZoom);
        setPan(clamped);
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const eraGeo = useMemo(() => getEraGeopolitics(currentBook.number), [currentBook.number]);

  const projection = useMemo(() => {
    const rotateLon = projectionMode === 'pacific' ? -155 : -14;
    return geoNaturalEarth1()
      .rotate([rotateLon, 0])
      .scale(172)
      .translate([WIDTH / 2, HEIGHT / 2 + 12]);
  }, [projectionMode]);

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGenerator(geoGraticule10()) ?? '', [pathGenerator]);

  // Reset camera on projection mode change
  useEffect(() => {
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setHoverTip(null);
    setSelectedCity(null);
  }, [projectionMode]);

  useEffect(() => {
    setHoverTip(null);
    setSelectedCity(null);
  }, [currentBook.number]);

  // Smoothly focus camera when a specific incarnation is selected
  useEffect(() => {
    if (disableAutoFocus || compact || !selectedIncarnation) return;
    if (selectedIncarnation.bookNumber !== currentBook.number) return;
    const pt = projection(selectedIncarnation.coords);
    if (!pt) return;
    const targetZoom = Math.max(cameraRef.current.zoom, 1.85);
    animateCameraTo(
      targetZoom,
      (WIDTH / 2 - pt[0]) * targetZoom,
      (HEIGHT / 2 - pt[1]) * targetZoom
    );
  }, [selectedIncarnation, currentBook.number, projection, animateCameraTo, disableAutoFocus, compact]);

  // Non-passive Ctrl/Cmd+wheel zoom so normal vertical page scroll is never hijacked
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      const nextZoom = Math.max(1, Math.min(4.2, +(cameraRef.current.zoom * factor).toFixed(2)));
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const activeIncarnations = useMemo(
    () =>
      INCARNATIONS.filter(
        (inc) => inc.bookNumber === currentBook.number && visibleSouls.has(inc.soulId)
      ),
    [currentBook.number, visibleSouls]
  );

  const pastIncarnations = useMemo(
    () =>
      INCARNATIONS.filter(
        (inc) => inc.bookNumber < currentBook.number && visibleSouls.has(inc.soulId)
      ),
    [currentBook.number, visibleSouls]
  );

  const visibleCities = useMemo(
    () =>
      MAJOR_CITIES.filter(
        (c) =>
          c.minBook <= currentBook.number &&
          (!c.maxBook || c.maxBook >= currentBook.number)
      ),
    [currentBook.number]
  );

  // Deterministic radial decluttering for tightly clustered markers (e.g., Samarqand, Gansu, Nsara)
  const positionedIncarnations = useMemo<PositionedIncarnation[]>(() => {
    const raw = activeIncarnations
      .map((inc) => {
        const pt = projection(inc.coords);
        if (!pt) return null;
        return { inc, baseX: pt[0], baseY: pt[1] };
      })
      .filter((x): x is { inc: Incarnation; baseX: number; baseY: number } => x !== null);

    const threshold = 22 / zoom;
    const visited = new Set<number>();
    const results: PositionedIncarnation[] = new Array(raw.length);

    for (let i = 0; i < raw.length; i++) {
      if (visited.has(i)) continue;
      const cluster = [i];
      visited.add(i);
      for (let j = i + 1; j < raw.length; j++) {
        if (visited.has(j)) continue;
        const dist = Math.hypot(raw[i].baseX - raw[j].baseX, raw[i].baseY - raw[j].baseY);
        if (dist < threshold) {
          cluster.push(j);
          visited.add(j);
        }
      }

      if (cluster.length === 1) {
        const item = raw[i];
        results[i] = {
          ...item,
          drawX: item.baseX,
          drawY: item.baseY,
          displaced: false,
        };
      } else {
        const cx = cluster.reduce((sum, idx) => sum + raw[idx].baseX, 0) / cluster.length;
        const cy = cluster.reduce((sum, idx) => sum + raw[idx].baseY, 0) / cluster.length;
        const radius = (21 + cluster.length * 3.5) / zoom;
        cluster.forEach((idx, orderIdx) => {
          const angle = -Math.PI / 2 + (orderIdx * 2 * Math.PI) / cluster.length;
          const item = raw[idx];
          results[idx] = {
            ...item,
            drawX: cx + Math.cos(angle) * radius,
            drawY: cy + Math.sin(angle) * radius,
            displaced: true,
          };
        });
      }
    }

    return results;
  }, [activeIncarnations, projection, zoom]);

  const visibleOverlays = useMemo(
    () =>
      ALTERNATE_POLITY_OVERLAYS.filter(
        (ov) =>
          ov.minBook <= currentBook.number &&
          (!ov.maxBook || ov.maxBook >= currentBook.number)
      ),
    [currentBook.number]
  );

  const visibleOceanLabels = useMemo(
    () =>
      OCEAN_REGION_LABELS.filter(
        (lbl) =>
          (!lbl.minBook || lbl.minBook <= currentBook.number) &&
          (!lbl.maxBook || lbl.maxBook >= currentBook.number)
      ),
    [currentBook.number]
  );

  const soulTrailPaths = useMemo(() => {
    const paths: {
      soulId: SoulId;
      d: string;
      key: string;
      isCurrent: boolean;
      isMidBookRebirth: boolean;
    }[] = [];
    ALL_SOUL_ORDER.forEach((soulId) => {
      if (!visibleSouls.has(soulId)) return;
      const list = getIncarnationsForSoul(soulId).filter((i) => i.bookNumber <= currentBook.number);
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        const d = pathGenerator({
          type: 'LineString',
          coordinates: [a.coords, b.coords],
        });
        if (d) {
          paths.push({
            soulId,
            d,
            key: `trail-${a.id}-${b.id}`,
            isCurrent: b.bookNumber === currentBook.number,
            isMidBookRebirth: a.bookNumber === b.bookNumber && b.bookNumber === currentBook.number,
          });
        }
      }
    });
    return paths;
  }, [currentBook.number, visibleSouls, pathGenerator]);

  const journeyPaths = useMemo(() => {
    const list: { inc: Incarnation; d: string; startPt: [number, number] | null }[] = [];
    for (const inc of activeIncarnations) {
      if (inc.journeyCoords && inc.journeyCoords.length >= 2) {
        const d = pathGenerator({
          type: 'LineString',
          coordinates: inc.journeyCoords,
        });
        if (d) {
          list.push({
            inc,
            d,
            startPt: projection(inc.journeyCoords[0]),
          });
        }
      }
    }
    return list;
  }, [activeIncarnations, pathGenerator, projection]);

  const cityIncarnations = useMemo(() => {
    if (!selectedCity) return [];
    return INCARNATIONS.filter((inc) => {
      if (inc.bookNumber > maxAllowedBook) return false;
      if (distanceDeg(inc.coords, selectedCity.coords) <= 4.5) return true;
      if (inc.journeyCoords?.some((c) => distanceDeg(c, selectedCity.coords) <= 4.5)) return true;
      return false;
    });
  }, [selectedCity, maxAllowedBook]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest?.('[data-marker="true"]')) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist: Math.max(1, dist), startZoom: cameraRef.current.zoom };
      setDragging(null);
      return;
    }

    // On touch devices at 100% zoom, allow vertical page scroll instead of trapping drag
    if (e.pointerType === 'touch' && cameraRef.current.zoom <= 1.01) {
      return;
    }

    setDragging({
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const scale = dist / pinchStartRef.current.dist;
      const nextZoom = Math.max(
        1,
        Math.min(4.2, +(pinchStartRef.current.startZoom * scale).toFixed(2))
      );
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
      return;
    }

    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragging.startX) * (WIDTH / rect.width);
    const dy = (e.clientY - dragging.startY) * (HEIGHT / rect.height);
    setPan(clampPan(dragging.panX + dx, dragging.panY + dy, zoom));
  };

  const handlePointerUp = (e?: React.PointerEvent<SVGSVGElement>) => {
    if (e) {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchStartRef.current = null;
      }
      try {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
    } else {
      activePointersRef.current.clear();
      pinchStartRef.current = null;
    }
    setDragging(null);
  };

  const handleDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest?.('[data-marker="true"]')) return;
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const clickY = ((e.clientY - rect.top) / rect.height) * HEIGHT;
    // Convert clicked SVG screen point back to unzoomed map coordinates
    const mapX = (clickX - WIDTH / 2 - pan.x) / zoom + WIDTH / 2;
    const mapY = (clickY - HEIGHT / 2 - pan.y) / zoom + HEIGHT / 2;
    const targetZoom = Math.min(4.2, +(zoom * 1.45).toFixed(2));
    animateCameraTo(
      targetZoom,
      (WIDTH / 2 - mapX) * targetZoom,
      (HEIGHT / 2 - mapY) * targetZoom
    );
  };

  const handleFocusBook = () => {
    const pt = projection(currentBook.mapCenter);
    if (!pt) return;
    const targetZoom = Math.min(2.6, Math.max(1.3, currentBook.mapZoom));
    animateCameraTo(
      targetZoom,
      (WIDTH / 2 - pt[0]) * targetZoom,
      (HEIGHT / 2 - pt[1]) * targetZoom
    );
  };

  const handleResetView = () => {
    animateCameraTo(1, 0, 0);
  };

  const mapTransform = `translate(${WIDTH / 2 + pan.x}, ${HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`;
  const inv = 1 / zoom;

  return (
    <div className="map-frame relative w-full bg-[var(--color-sea)] border border-[var(--color-hairline)] overflow-hidden select-none">
      {/* Compact Top Cartouche Strip on narrow containers (< 540px) so it never overlaps zoom controls */}
      <div className="map-cartouche-bar items-center justify-between gap-2 px-3 py-2 bg-[var(--color-paper-soft)] border-b border-[var(--color-hairline)]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-[var(--color-ink-muted)] tabular-nums">
            <span className="text-[var(--color-ink)] font-medium">Book {currentBook.roman}</span>
            <span aria-hidden="true">·</span>
            <span>{currentBook.dateRange}</span>
          </div>
          <div className="font-display text-base font-semibold leading-tight text-[var(--color-ink)] truncate">
            {currentBook.title}
          </div>
        </div>
        <div className="flex items-center bg-[var(--color-paper)] border border-[var(--color-hairline)] divide-x divide-[var(--color-hairline)] shrink-0">
          <button
            type="button"
            onClick={() => animateCameraTo(zoom * 1.28, pan.x * 1.28, pan.y * 1.28)}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = Math.max(1, zoom / 1.28);
              animateCameraTo(next, next === 1 ? 0 : pan.x / 1.28, next === 1 ? 0 : pan.y / 1.28);
            }}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFocusBook}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
            title="Center on current book region"
            aria-label="Center on current book region"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
            title="Reset world view"
            aria-label="Reset world view"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Map Canvas Wrapper */}
      <div className="relative">
        {/* Archival double-line cartographic neatline */}
        <div
          className="pointer-events-none absolute inset-1.5 border z-10"
          style={{ borderColor: 'var(--map-neatline)' }}
        />

        {/* Floating Corner Map Controls (>= 540px container width only) */}
        <div className="map-cartouche-overlay absolute top-4 right-4 z-20">
          <div className="flex items-center bg-[var(--color-paper-soft)]/95 border border-[var(--color-hairline)] divide-x divide-[var(--color-hairline)]">
            <button
              type="button"
              onClick={() => animateCameraTo(zoom * 1.28, pan.x * 1.28, pan.y * 1.28)}
              className="p-2 min-w-[34px] min-h-[34px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = Math.max(1, zoom / 1.28);
                animateCameraTo(next, next === 1 ? 0 : pan.x / 1.28, next === 1 ? 0 : pan.y / 1.28);
              }}
              className="p-2 min-w-[34px] min-h-[34px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFocusBook}
              className="p-2 min-w-[34px] min-h-[34px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer"
              title="Center on current book region"
              aria-label="Center on current book region"
            >
              <Compass className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="p-2 min-w-[34px] min-h-[34px] flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-limestone)] transition-colors cursor-pointer"
              title="Reset world view"
              aria-label="Reset world view"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Floating Top-left Era Cartouche (>= 540px container width only) */}
        <div className="map-cartouche-overlay pointer-events-none absolute top-4 left-4 z-20 bg-[var(--color-paper-soft)]/92 px-3 py-1.5 border border-[var(--color-hairline)] max-w-[270px]">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--color-ink-muted)] tabular-nums">
            <span className="text-[var(--color-ink)] font-medium">Book {currentBook.roman}</span>
            <span aria-hidden="true">·</span>
            <span>{currentBook.dateRange}</span>
          </div>
          <div className="font-display text-lg font-semibold leading-tight text-[var(--color-ink)] mt-0.5">
            {currentBook.title}
          </div>
          {!compact && showBorders && (
            <div className="text-[10.5px] text-[var(--color-ink-muted)] leading-snug mt-0.5">
              {eraGeo.headline}
            </div>
          )}
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={`w-full h-auto block ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ touchAction: zoom > 1.01 ? 'none' : 'pan-y' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          onPointerLeave={() => {
            if (!dragging) setHoverTip(null);
          }}
          role="img"
          aria-label={`Interactive alternate-history world map showing Book ${currentBook.roman}: ${currentBook.title}`}
        >
        <defs>
          <radialGradient id="oceanVignette" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="var(--map-ocean-inner)" />
            <stop offset="100%" stopColor="var(--map-ocean-outer)" />
          </radialGradient>

          {/* Subtle engraved copperplate paper grain inside the atlas frame */}
          <filter id="mapPaperGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.75"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>

          {/* Subtle archival diagonal hatch for plague-depopulated Firanja */}
          <pattern
            id="hatchPlague"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <rect width="6" height="6" fill="var(--map-hatch-plague-bg)" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="var(--map-hatch-plague-line)"
              strokeWidth="1.2"
              opacity="0.65"
            />
          </pattern>

          {/* Subtle crimson cross-hatch for the Long War Asura Front */}
          <pattern
            id="hatchFront"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-38)"
          >
            <rect width="7" height="7" fill="var(--map-hatch-front-bg)" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="7"
              stroke="var(--map-hatch-front-line)"
              strokeWidth="1.4"
              opacity="0.55"
            />
          </pattern>

          {/* Directional arrowheads for each soul's lifetime journey routes */}
          {ALL_SOUL_ORDER.map((sid) => (
            <marker
              key={`arrow-${sid}`}
              id={`journey-arrow-${sid}`}
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill={SOULS[sid].color} opacity="0.88" />
            </marker>
          ))}
        </defs>

        <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="url(#oceanVignette)" />
        <rect
          x="0"
          y="0"
          width={WIDTH}
          height={HEIGHT}
          filter="url(#mapPaperGrain)"
          opacity="0.065"
          pointerEvents="none"
        />

        <g transform={mapTransform}>
          {/* Graticule */}
          <path
            d={graticulePath}
            fill="none"
            stroke="var(--map-graticule)"
            strokeWidth={0.5 * inv}
            opacity="0.7"
          />

          {/* Dynamic Alternate-History Empire Polygons */}
          <g>
            {WORLD_COUNTRY_FEATURES.map((feat, idx) => {
              const isoId = feat.id !== undefined ? String(feat.id) : '';
              const polityId = showBorders ? eraGeo.countryPolities[isoId] : undefined;
              const style = polityId ? POLITY_STYLES[polityId] : undefined;
              const fill = style
                ? style.pattern === 'plague'
                  ? 'url(#hatchPlague)'
                  : style.pattern === 'front'
                    ? 'url(#hatchFront)'
                    : style.fill
                : 'var(--map-land-default)';
              const stroke = style ? style.stroke : 'var(--map-land-stroke)';

              return (
                <path
                  key={feat.id ?? idx}
                  d={pathGenerator(feat) ?? ''}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={(style ? 0.65 : 0.45) * inv}
                  style={{ transition: 'fill 380ms ease, stroke 380ms ease' }}
                />
              );
            })}
          </g>

          {/* Sub-national Alternate-History Polity Overlays (Fangzhang, Hodenosaunee, Gansu Front) */}
          {showBorders && visibleOverlays.length > 0 && (
            <g>
              {visibleOverlays.map((ov) => {
                const style = POLITY_STYLES[ov.polity];
                const fill =
                  style.pattern === 'front'
                    ? 'url(#hatchFront)'
                    : style.pattern === 'plague'
                      ? 'url(#hatchPlague)'
                      : style.fill;
                return (
                  <path
                    key={ov.id}
                    d={pathGenerator(ov.feature) ?? ''}
                    fill={fill}
                    fillOpacity="0.88"
                    stroke={style.stroke}
                    strokeWidth={0.9 * inv}
                    strokeDasharray={`${3 * inv} ${2 * inv}`}
                    style={{ transition: 'opacity 360ms ease' }}
                  />
                );
              })}
            </g>
          )}

          {/* Subtle Archival Ocean & Macro-Region Typography */}
          {showLabels && !compact && (
            <g pointerEvents="none">
              {visibleOceanLabels.map((lbl) => {
                const pt = projection(lbl.coords);
                if (!pt) return null;
                const isOcean = lbl.kind === 'ocean';
                return (
                  <g key={lbl.id} transform={`translate(${pt[0]}, ${pt[1]})`}>
                    <text
                      textAnchor="middle"
                      fontFamily="var(--font-display)"
                      fontSize={(isOcean ? 10.5 : 8.5) * inv}
                      fontStyle={isOcean ? 'italic' : 'normal'}
                      fontWeight={isOcean ? 500 : 600}
                      letterSpacing={`${(isOcean ? 2.6 : 2.0) * inv}px`}
                      fill={isOcean ? 'var(--map-ocean-label)' : 'var(--map-region-label)'}
                      opacity={isOcean ? 0.65 : 0.45}
                    >
                      {lbl.name}
                    </text>
                    {lbl.sublabel && (
                      <text
                        y={8.5 * inv}
                        textAnchor="middle"
                        fontFamily="var(--font-display)"
                        fontSize={7.2 * inv}
                        fontStyle="italic"
                        fill="var(--map-ocean-label)"
                        opacity="0.52"
                      >
                        {lbl.sublabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Past incarnation reincarnation trails */}
          {showArcs && showPastTrails && (
            <g>
              {soulTrailPaths.map(({ soulId, d, key, isCurrent, isMidBookRebirth }) => {
                const isSelectedSoul = selectedIncarnation?.soulId === soulId;
                return (
                  <path
                    key={key}
                    d={d}
                    fill="none"
                    stroke={SOULS[soulId].color}
                    strokeWidth={(isMidBookRebirth ? 1.9 : isCurrent ? 1.55 : 0.85) * inv}
                    strokeDasharray={
                      isMidBookRebirth
                        ? `${2 * inv} ${2.5 * inv}`
                        : `${isCurrent ? 5 : 2.5} ${isCurrent ? 3 : 3.5}`
                    }
                    opacity={isSelectedSoul ? 0.88 : isMidBookRebirth ? 0.82 : isCurrent ? 0.48 : 0.22}
                    className="arc-fade"
                  />
                );
              })}
            </g>
          )}

          {/* Active lifetime journey arcs with directional arrowheads and origin rings */}
          {showArcs && (
            <g>
              {journeyPaths.map(({ inc, d, startPt }) => {
                const soul = SOULS[inc.soulId];
                const isSelected = selectedIncarnation?.id === inc.id;
                const opacity = selectedIncarnation && !isSelected ? 0.32 : 0.9;
                return (
                  <g key={`journey-${inc.id}`} opacity={opacity} className="arc-fade">
                    <path
                      d={d}
                      fill="none"
                      stroke={soul.color}
                      strokeWidth={(isSelected ? 2.5 : 1.65) * inv}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd={`url(#journey-arrow-${inc.soulId})`}
                    />
                    {startPt && (
                      <circle
                        cx={startPt[0]}
                        cy={startPt[1]}
                        r={3 * inv}
                        fill="var(--color-glyph-halo)"
                        stroke={soul.color}
                        strokeWidth={1.3 * inv}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Past city breadcrumb dots */}
          {showPastTrails && (
            <g>
              {pastIncarnations.map((inc) => {
                const pt = projection(inc.coords);
                if (!pt) return null;
                return (
                  <circle
                    key={`past-${inc.id}`}
                    cx={pt[0]}
                    cy={pt[1]}
                    r={2.3 * inv}
                    fill={SOULS[inc.soulId].color}
                    opacity="0.3"
                  />
                );
              })}
            </g>
          )}

          {/* Major Alternate-History Cities (clickable & keyboard focusable) */}
          {showLabels && (
            <g>
              {visibleCities.map((city) => {
                const pt = projection(city.coords);
                if (!pt) return null;
                const isSelectedCity = selectedCity?.id === city.id;
                const openTip = () => {
                  const sx = (pt[0] - WIDTH / 2) * zoom + WIDTH / 2 + pan.x;
                  const sy = (pt[1] - HEIGHT / 2) * zoom + HEIGHT / 2 + pan.y;
                  setHoverTip({ kind: 'city', city, x: sx, y: sy });
                };

                return (
                  <g
                    key={city.id}
                    data-marker="true"
                    transform={`translate(${pt[0]}, ${pt[1]})`}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`City ${city.name}: ${city.development}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCity((prev) => (prev?.id === city.id ? null : city));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        setSelectedCity((prev) => (prev?.id === city.id ? null : city));
                      } else if (e.key === ' ') {
                        e.preventDefault();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === ' ') {
                        setSelectedCity((prev) => (prev?.id === city.id ? null : city));
                      }
                    }}
                    onMouseEnter={openTip}
                    onMouseLeave={() => setHoverTip(null)}
                    onFocus={openTip}
                    onBlur={() => setHoverTip(null)}
                  >
                    <circle r={7 * inv} fill="transparent" />
                    {isSelectedCity && (
                      <circle
                        r={5.5 * inv}
                        fill="none"
                        stroke="var(--color-ink)"
                        strokeWidth={1.1 * inv}
                      />
                    )}
                    <circle
                      r={(city.tier === 1 ? 2.6 : 1.9) * inv}
                      fill={isSelectedCity ? 'var(--color-ink)' : 'var(--map-city-fill)'}
                      stroke="var(--map-city-stroke)"
                      strokeWidth={0.95 * inv}
                    />
                    <text
                      x={4.6 * inv}
                      y={-3 * inv}
                      fontFamily="var(--font-display)"
                      fontSize={(city.tier === 1 ? 10.2 : 8.6) * inv}
                      fontStyle={city.tier === 1 ? 'italic' : 'normal'}
                      fontWeight={city.tier === 1 || isSelectedCity ? 600 : 400}
                      fill="var(--map-city-text)"
                      opacity={city.tier === 1 || isSelectedCity ? 0.92 : 0.72}
                      pointerEvents="none"
                    >
                      {city.name}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Cultural Development Regional Callouts */}
          {showCultural && !compact && (
            <g pointerEvents="none">
              {eraGeo.culturalMarkers.map((cm) => {
                const pt = projection(cm.coords);
                if (!pt) return null;
                return (
                  <g key={cm.id} transform={`translate(${pt[0]}, ${pt[1] + 18 * inv})`}>
                    <rect
                      x={-44 * inv}
                      y={-9 * inv}
                      width={88 * inv}
                      height={18 * inv}
                      fill="var(--map-callout-bg)"
                      fillOpacity="0.88"
                      stroke="var(--map-callout-border)"
                      strokeWidth={0.55 * inv}
                    />
                    <text
                      y={-0.6 * inv}
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fontSize={6.5 * inv}
                      fontWeight="500"
                      fill="var(--color-ink)"
                    >
                      {cm.label}
                    </text>
                    <text
                      y={6.4 * inv}
                      textAnchor="middle"
                      fontFamily="var(--font-body)"
                      fontSize={5.5 * inv}
                      fill="var(--color-ink-muted)"
                    >
                      {cm.sublabel}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Declutter leader lines for displaced clustered markers */}
          <g pointerEvents="none">
            {positionedIncarnations.map(({ inc, baseX, baseY, drawX, drawY, displaced }) => {
              if (!displaced) return null;
              return (
                <g key={`leader-${inc.id}`}>
                  <line
                    x1={baseX}
                    y1={baseY}
                    x2={drawX}
                    y2={drawY}
                    stroke={SOULS[inc.soulId].color}
                    strokeWidth={0.9 * inv}
                    opacity="0.55"
                  />
                  <circle
                    cx={baseX}
                    cy={baseY}
                    r={1.8 * inv}
                    fill={SOULS[inc.soulId].color}
                    opacity="0.7"
                  />
                </g>
              );
            })}
          </g>

          {/* Active Era Incarnation Markers */}
          <g>
            {positionedIncarnations.map(({ inc, drawX, drawY }) => {
              const soul = SOULS[inc.soulId];
              const isSelected = selectedIncarnation?.id === inc.id;
              const r = (isSelected ? 10.5 : 8.5) * inv;
              const openTip = () => {
                const screenX = (drawX - WIDTH / 2) * zoom + WIDTH / 2 + pan.x;
                const screenY = (drawY - HEIGHT / 2) * zoom + HEIGHT / 2 + pan.y;
                setHoverTip({ kind: 'incarnation', inc, x: screenX, y: screenY });
              };

              return (
                <g
                  key={inc.id}
                  data-marker="true"
                  transform={`translate(${drawX}, ${drawY})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCity(null);
                    onSelectIncarnation(inc);
                  }}
                  onMouseEnter={openTip}
                  onMouseLeave={() => setHoverTip(null)}
                  onFocus={openTip}
                  onBlur={() => setHoverTip(null)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${inc.name}, ${soul.archetype} (${inc.soulId}) in ${inc.placeName}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setSelectedCity(null);
                      onSelectIncarnation(inc);
                    } else if (e.key === ' ') {
                      e.preventDefault();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === ' ') {
                      setSelectedCity(null);
                      onSelectIncarnation(inc);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      r={r * 1.65}
                      fill="none"
                      stroke={soul.color}
                      strokeWidth={1.3 * inv}
                      opacity="0.7"
                    />
                  )}
                  <circle r={Math.max(r * 1.9, 17 * inv)} fill="transparent" />

                  {soul.shape === 'circle' && (
                    <circle r={r} fill={soul.color} stroke="var(--color-glyph-halo)" strokeWidth={1.8 * inv} />
                  )}
                  {soul.shape === 'diamond' && (
                    <polygon
                      points={`0,${-r * 1.18} ${r * 1.18},0 0,${r * 1.18} ${-r * 1.18},0`}
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth={1.8 * inv}
                    />
                  )}
                  {soul.shape === 'square' && (
                    <rect
                      x={-r * 0.9}
                      y={-r * 0.9}
                      width={r * 1.8}
                      height={r * 1.8}
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth={1.8 * inv}
                    />
                  )}
                  {soul.shape === 'triangle' && (
                    <polygon
                      points={`0,${-r * 1.2} ${r * 1.15},${r * 0.9} ${-r * 1.15},${r * 0.9}`}
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth={1.8 * inv}
                    />
                  )}
                  {soul.shape === 'hexagon' && (
                    <polygon
                      points={`0,${-r * 1.12} ${r * 0.97},${-r * 0.56} ${r * 0.97},${r * 0.56} 0,${r * 1.12} ${-r * 0.97},${r * 0.56} ${-r * 0.97},${-r * 0.56}`}
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth={1.8 * inv}
                    />
                  )}
                  {soul.shape === 'pentagon' && (
                    <polygon
                      points={`0,${-r * 1.15} ${r * 1.09},${-r * 0.35} ${r * 0.68},${r * 0.94} ${-r * 0.68},${r * 0.94} ${-r * 1.09},${-r * 0.35}`}
                      fill={soul.color}
                      stroke="var(--color-glyph-halo)"
                      strokeWidth={1.8 * inv}
                    />
                  )}

                  <text
                    y={(soul.shape === 'triangle' ? 3.5 : 3.2) * inv}
                    textAnchor="middle"
                    fill="var(--color-glyph-text)"
                    fontSize={8.5 * inv}
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                    pointerEvents="none"
                  >
                    {soul.letter}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Compass Rose */}
          <g
            transform={`translate(${projectionMode === 'pacific' ? 830 : 88}, 418)`}
            opacity="0.52"
            pointerEvents="none"
          >
            <circle r="19" fill="none" stroke="var(--color-ink-muted)" strokeWidth="0.6" />
            <circle r="16" fill="none" stroke="var(--color-ink-muted)" strokeWidth="0.4" strokeDasharray="1.5 2" />
            <line x1="0" y1="-24" x2="0" y2="24" stroke="var(--color-ink-muted)" strokeWidth="0.7" />
            <line x1="-24" y1="0" x2="24" y2="0" stroke="var(--color-ink-muted)" strokeWidth="0.7" />
            <polygon points="0,-20 3,-4 0,-7 -3,-4" fill="var(--color-ink-muted)" />
            <text
              y="-27"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontSize="8"
              fill="var(--color-ink-muted)"
            >
              N
            </text>
          </g>
        </g>
      </svg>

      {/* Clickable City Dossier Card */}
      {selectedCity && (
        <div
          className="absolute bottom-3 left-3 right-3 sm:right-auto z-30 bg-[var(--color-paper-soft)]/98 border border-[var(--color-ink)]/30 p-3.5 shadow-md sm:max-w-[300px] space-y-2"
          role="region"
          aria-label={`City dossier for ${selectedCity.name}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono text-[var(--color-ink-faint)]">
                {POLITY_STYLES[selectedCity.polity].label}
              </div>
              <div className="font-display text-xl font-semibold text-[var(--color-ink)] leading-tight">
                {selectedCity.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCity(null)}
              className="p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-limestone)] cursor-pointer"
              aria-label={`Close ${selectedCity.name} dossier`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[12px] leading-snug text-[var(--color-ink-muted)]">
            {selectedCity.development}
          </p>
          {cityIncarnations.length > 0 && (
            <div className="pt-2 border-t border-[var(--color-hairline)] space-y-1.5">
              <div className="text-[10px] font-mono text-[var(--color-ink-faint)]">
                Connected incarnations
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cityIncarnations.slice(0, 6).map((inc) => (
                  <button
                    key={inc.id}
                    type="button"
                    onClick={() => {
                      setSelectedCity(null);
                      onSelectIncarnation(inc);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] bg-[var(--color-limestone)]/70 hover:bg-[var(--color-limestone)] text-[var(--color-ink)] border border-[var(--color-hairline)] cursor-pointer"
                  >
                    <SoulGlyph soulId={inc.soulId} size={10} />
                    <span>{inc.name.split(' ')[0]}</span>
                    <span className="font-mono text-[9.5px] text-[var(--color-ink-faint)]">
                      {getBookByNumber(inc.bookNumber).roman}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hover / Focus Tooltip */}
      {hoverTip && !selectedCity && (
        <div
          className="pointer-events-none absolute z-30 bg-[var(--color-paper-soft)] border border-[var(--color-ink)]/25 px-3 py-2 shadow-sm max-w-[235px]"
          style={{
            left: `clamp(12px, ${(hoverTip.x / WIDTH) * 100}%, calc(100% - 238px))`,
            top: `max(12px, ${(hoverTip.y / HEIGHT) * 100 - 16}%)`,
          }}
        >
          {hoverTip.kind === 'incarnation' ? (
            <>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--color-ink-muted)]">
                <span style={{ color: SOULS[hoverTip.inc.soulId].color }} className="font-medium">
                  {hoverTip.inc.soulId}
                </span>
                <span aria-hidden="true">·</span>
                <span>{SOULS[hoverTip.inc.soulId].archetype}</span>
                <span aria-hidden="true">·</span>
                <span>{hoverTip.inc.form.replace(' · Human', '')}</span>
              </div>
              <div className="font-display text-base font-semibold text-[var(--color-ink)] leading-snug">
                {hoverTip.inc.name}
              </div>
              <div className="text-[11.5px] text-[var(--color-ink-muted)] mt-0.5">
                {hoverTip.inc.placeName}
              </div>
            </>
          ) : (
            <>
              <div className="text-[10.5px] font-mono text-[var(--color-ink-faint)]">
                {POLITY_STYLES[hoverTip.city.polity].label}
              </div>
              <div className="font-display text-base font-semibold text-[var(--color-ink)] leading-snug">
                {hoverTip.city.name}
              </div>
              <div className="text-[11.5px] text-[var(--color-ink-muted)] mt-0.5 leading-snug">
                {hoverTip.city.development}
              </div>
              <div className="text-[10px] font-mono text-[var(--color-ink-faint)] mt-1">
                Click for connected souls
              </div>
            </>
          )}
        </div>
      )}
      </div>

      {/* Dynamic Geopolitical Legend Strip (single scrollable row on mobile, wrapping on desktop) */}
      <div className="px-3 sm:px-4 py-2 bg-[var(--color-paper-soft)]/94 border-t border-[var(--color-hairline)] flex items-center justify-between gap-3 text-[11px] text-[var(--color-ink-muted)]">
        {showBorders ? (
          <div className="flex items-center gap-x-3.5 gap-y-1 flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar min-w-0">
            {eraGeo.activeLegend.map((pid) => {
              const st = POLITY_STYLES[pid];
              return (
                <span key={pid} className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <span
                    className="w-3 h-2.5 border inline-block shrink-0"
                    style={{
                      backgroundColor: st.fill,
                      borderColor: st.stroke,
                    }}
                    aria-hidden="true"
                  />
                  <span>{st.label}</span>
                </span>
              );
            })}
          </div>
        ) : (
          <span className="truncate">Tap any marker or city · Solid: route · Dashed: rebirth</span>
        )}
        <div className="flex items-center gap-3 font-mono tabular-nums text-[10.5px] shrink-0">
          <span className="hidden md:inline text-[var(--color-ink-faint)]">
            Ctrl+scroll or double-click to zoom
          </span>
          <span>{Math.round(zoom * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
