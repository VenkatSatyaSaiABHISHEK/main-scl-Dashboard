import React, { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import campusLottie from '../assets/campus-lottie.json';

export const MASCOT_LOOP_TRACK = 1;

/**
 * Memoized Lottie player using lottie-web directly with a cloned animationData
 * so React StrictMode double-mounting and parent telemetry ticks never interrupt playback.
 */
export const LottieMascot: React.FC<{ className?: string }> = React.memo(
  ({ className = '' }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const clonedData = structuredClone(campusLottie);
      const anim = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        animationData: clonedData,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
        },
      });

      anim.play();

      return () => {
        anim.destroy();
      };
    }, []);

    return <div ref={containerRef} className={className} aria-hidden="true" />;
  }
);

LottieMascot.displayName = 'LottieMascot';
