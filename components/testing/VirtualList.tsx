"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface VirtualListProps<T> { 
    items: T[];
    rowHeight: number;
    overscan?: number;
    getKey: (item: T) => string | number;
    renderRow: (item: T) => ReactNode; 
}

export default function VirtualList<T> ({
    items, 
    rowHeight,
    overscan = 6,
    getKey,
    renderRow,
}: VirtualListProps<T>) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(0);

    useEffect(()=> {
        const el = containerRef.current;
        if (!el) return;
        const observer = new ResizeObserver(() => setViewportHeight(el.clientHeight));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const firstVisible = Math.floor(scrollTop/rowHeight);
    const visibleCount = Math.ceil(viewportHeight/ rowHeight);
    const start = Math.max(0, firstVisible-overscan);
    const end = Math.min(items.length, firstVisible + visibleCount + overscan);
    const mounted = items.slice(start, end);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-1">
            <p className="font-sans text-[11px] text-zinc-600">
                {items.length.toLocaleString()} rows . {mounted.length} mounted in the DOM (rows{" "}
                {items.length === 0 ? 0 : start + 1}-{end})
            </p>
            <div
                ref={containerRef}
                onScroll={(e)=> setScrollTop(e.currentTarget.scrollTop)}
                className="min-h-0 flex-1 overflow-y-auto rounded border border-zinc-800"
            >
                <div style={{ height: items.length * rowHeight, position: "relative" }}>
                    {mounted.map((item,i)=> ( 
                        <div
                            key={getKey(item)}
                            style={{
                                position: "absolute",
                                top: (start + i) * rowHeight,
                                left: 0,
                                right: 0,
                                height: rowHeight,
                            }}
                        >
                            {renderRow(item)}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}


