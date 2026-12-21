'use client';

import { useEffect, useState } from 'react';

import FluidType from '@/components/ui/fluid-type';

/**
 * The hero's liquid-glass cursor flash, for dark blocks. Put it inside a
 * `relative` dark block: the glass follows the pointer over the whole block
 * (no letters, only the trail). Off on touch screens and with reduced motion.
 */
export default function DarkGlow({ brush = 105 }: { brush?: number }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  }, []);

  if (!on) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      <FluidType
        lines={['']}
        globalPointer
        visibleThreshold={0}
        heading={false}
        autoSweep={false}
        brush={brush}
        spill={0.9}
        spillColor={1}
        tint={0}
        outline="rgba(0,0,0,0)"
      />
    </div>
  );
}
