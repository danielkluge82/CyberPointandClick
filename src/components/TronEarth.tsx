import React, { useRef, useState } from 'react';
import { EARTH_FRAMES, EarthFrameData } from '../data/earthFrames';

export interface TronEarthProps {
  frameIndex: number;
  neonColor?: string;
  sphereDarkColor?: string;
  size?: number | string;
  glowStdDev?: number;
  showScanSweep?: boolean;
  showAxisOverlay?: boolean;
  isInteractiveDrag?: boolean;
  onFrameChange?: (newIndex: number) => void;
  onHotspotClick?: (pointId: string) => void;
  activeHotspotId?: string | null;
  className?: string;
  uniqueId?: string;
}

export const TronEarth: React.FC<TronEarthProps> = ({
  frameIndex,
  neonColor = '#00ffff',
  sphereDarkColor = '#061626',
  size = '100%',
  glowStdDev = 3,
  showScanSweep = false,
  showAxisOverlay = false,
  isInteractiveDrag = true,
  onFrameChange,
  onHotspotClick,
  activeHotspotId,
  className = '',
  uniqueId = 'main'
}) => {
  // Constrain frame index between 0 and 7
  const safeIndex = ((frameIndex % 8) + 8) % 8;
  const currentFrame: EarthFrameData = EARTH_FRAMES[safeIndex];

  // Drag interaction state
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startIndex = useRef(safeIndex);
  const [cursorStyle, setCursorStyle] = useState<'grab' | 'grabbing'>('grab');

  const filterId = `glow-${uniqueId}`;
  const gradientId = `sphereShade-${uniqueId}`;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isInteractiveDrag || !onFrameChange) return;
    isDragging.current = true;
    startX.current = e.clientX;
    startIndex.current = safeIndex;
    setCursorStyle('grabbing');
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !onFrameChange) return;
    const deltaX = e.clientX - startX.current;
    // Every 30px moved horizontally advances or retreats 1 frame
    const frameShift = Math.floor(deltaX / 30);
    const newIndex = ((startIndex.current + frameShift) % 8 + 8) % 8;
    if (newIndex !== safeIndex) {
      onFrameChange(newIndex);
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    setCursorStyle('grab');
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isInteractiveDrag || !onFrameChange) return;
    isDragging.current = true;
    startX.current = e.touches[0].clientX;
    startIndex.current = safeIndex;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || !onFrameChange) return;
    const deltaX = e.touches[0].clientX - startX.current;
    const frameShift = Math.floor(deltaX / 30);
    const newIndex = ((startIndex.current + frameShift) % 8 + 8) % 8;
    if (newIndex !== safeIndex) {
      onFrameChange(newIndex);
    }
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
  };

  return (
    <div
      className={`relative select-none inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size, cursor: isInteractiveDrag ? cursorStyle : 'default' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="img"
      aria-label={`TRON 3D Wireframe Erde - Frame ${safeIndex + 1} (${currentFrame.label})`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 400 400"
        width="100%"
        height="100%"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={glowStdDev} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={gradientId} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor={sphereDarkColor} />
            <stop offset="70%" stopColor="#020810" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
        </defs>

        {/* Dynamic rendering of exact elements from user frames */}
        {currentFrame.elements.map((el, i) => {
          if (el.type === 'circle') {
            const isBaseSphere = el.props.fill === 'url(#sphereShade)';
            return (
              <circle
                key={i}
                cx={el.props.cx as number}
                cy={el.props.cy as number}
                r={el.props.r as number}
                fill={isBaseSphere ? `url(#${gradientId})` : (el.props.fill as string || 'none')}
                stroke={neonColor}
                strokeWidth={el.props.strokeWidth as number}
                opacity={el.props.opacity as number ?? 1}
                filter={`url(#${filterId})`}
              />
            );
          }
          if (el.type === 'line') {
            return (
              <line
                key={i}
                x1={el.props.x1 as number}
                y1={el.props.y1 as number}
                x2={el.props.x2 as number}
                y2={el.props.y2 as number}
                stroke={neonColor}
                strokeWidth={el.props.strokeWidth as number}
                opacity={el.props.opacity as number ?? 1}
                filter={`url(#${filterId})`}
              />
            );
          }
          if (el.type === 'path') {
            return (
              <path
                key={i}
                d={el.props.d as string}
                fill="none"
                stroke={neonColor}
                strokeWidth={el.props.strokeWidth as number}
                opacity={el.props.opacity as number ?? 1}
                filter={`url(#${filterId})`}
              />
            );
          }
          return null;
        })}

        {/* Optional Rotation Axis Indicators (Physics Context) */}
        {showAxisOverlay && (
          <g className="transition-opacity duration-300">
            {/* North Pole Marker */}
            <circle cx="200" cy="50" r="4" fill="#ffffff" filter={`url(#${filterId})`} />
            <line x1="200" y1="20" x2="200" y2="45" stroke="#ffffff" strokeWidth="2" strokeDasharray="3,3" />
            <text x="200" y="15" fill={neonColor} fontSize="11" textAnchor="middle" className="font-mono-code font-bold tracking-widest">
              N-POL [ω = 7.29e-5 rad/s]
            </text>

            {/* South Pole Marker */}
            <circle cx="200" cy="350" r="4" fill="#ffffff" filter={`url(#${filterId})`} />
            <line x1="200" y1="355" x2="200" y2="380" stroke="#ffffff" strokeWidth="2" strokeDasharray="3,3" />
            <text x="200" y="394" fill={neonColor} fontSize="11" textAnchor="middle" className="font-mono-code font-bold tracking-widest">
              S-POL [DREHACHSE 23.44°]
            </text>
          </g>
        )}

        {/* Optional Scanning Sweep Line */}
        {showScanSweep && (
          <g>
            <line
              x1="50"
              y1="200"
              x2="350"
              y2="200"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeOpacity="0.4"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 200 200"
                to="360 200 200"
                dur="4s"
                repeatCount="indefinite"
              />
            </line>
          </g>
        )}

        {/* Interactive Physics Hotspot Markers */}
        {onHotspotClick && (
          <g className="cursor-pointer">
            {/* Coriolis Point */}
            <g
              transform="translate(260, 130)"
              onClick={(e) => { e.stopPropagation(); onHotspotClick('coriolis'); }}
              className="group"
            >
              <circle
                r="9"
                fill="none"
                stroke={activeHotspotId === 'coriolis' ? '#ffffff' : neonColor}
                strokeWidth="1.5"
                opacity="0.8"
              >
                <animate attributeName="r" values="7;13;7" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill={activeHotspotId === 'coriolis' ? '#ffffff' : neonColor} />
            </g>

            {/* Centrifugal Equator Point */}
            <g
              transform="translate(345, 200)"
              onClick={(e) => { e.stopPropagation(); onHotspotClick('centrifugal'); }}
              className="group"
            >
              <circle
                r="9"
                fill="none"
                stroke={activeHotspotId === 'centrifugal' ? '#ffffff' : neonColor}
                strokeWidth="1.5"
                opacity="0.8"
              >
                <animate attributeName="r" values="7;13;7" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.4s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill={activeHotspotId === 'centrifugal' ? '#ffffff' : neonColor} />
            </g>

            {/* Geodynamo Magnetic North */}
            <g
              transform="translate(200, 55)"
              onClick={(e) => { e.stopPropagation(); onHotspotClick('geodynamo'); }}
              className="group"
            >
              <circle
                r="9"
                fill="none"
                stroke={activeHotspotId === 'geodynamo' ? '#ffffff' : neonColor}
                strokeWidth="1.5"
                opacity="0.8"
              >
                <animate attributeName="r" values="7;13;7" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill={activeHotspotId === 'geodynamo' ? '#ffffff' : neonColor} />
            </g>

            {/* Albedo Point */}
            <g
              transform="translate(140, 80)"
              onClick={(e) => { e.stopPropagation(); onHotspotClick('albedo'); }}
              className="group"
            >
              <circle
                r="9"
                fill="none"
                stroke={activeHotspotId === 'albedo' ? '#ffffff' : neonColor}
                strokeWidth="1.5"
                opacity="0.8"
              >
                <animate attributeName="r" values="7;13;7" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.2s" repeatCount="indefinite" />
              </circle>
              <circle r="4" fill={activeHotspotId === 'albedo' ? '#ffffff' : neonColor} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
