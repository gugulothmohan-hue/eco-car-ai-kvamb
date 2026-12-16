import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Footprints,
  Lightbulb,
  Volume2,
} from 'lucide-react';
import type {
  NightColorTone,
  NightDestination,
  NightDirectionMode,
  NightLightPathState,
  NightWallTrack,
} from '../types';

interface NightLightPathProps {
  pathState: NightLightPathState;
  largeText: boolean;
  onChangePath: (patch: Partial<NightLightPathState>) => void;
  onSpeakWalkGuide: () => void;
}

const DESTINATIONS: Array<{ id: NightDestination; label: string; steps: string }> = [
  { id: 'bathroom', label: 'Bed → Bathroom', steps: '12 steps · Straight, then turn left' },
  { id: 'kitchen', label: 'Bed → Kitchen', steps: '22 steps · Down hall, turn right' },
  { id: 'living_room', label: 'Bed → Living Room', steps: '18 steps · Down hall, straight ahead' },
  { id: 'front_hall', label: 'Bed → Front Hall', steps: '26 steps · Past living room to foyer' },
];

const WALL_TRACKS: Array<{ id: NightWallTrack; label: string }> = [
  { id: 'left_wall', label: 'Left Wall Handrail' },
  { id: 'center_corridor', label: 'Center Corridor' },
  { id: 'right_wall', label: 'Right Wall Guide' },
];

const COLOR_TONES: Array<{ id: NightColorTone; label: string; stroke: string; glow: string }> = [
  { id: 'warm_amber', label: 'Warm Amber', stroke: '#F59E0B', glow: 'rgba(245,158,11,0.35)' },
  { id: 'soft_emerald', label: 'Soft Emerald', stroke: '#10B981', glow: 'rgba(16,185,129,0.35)' },
  { id: 'moon_white', label: 'Moon White', stroke: '#E2E8F0', glow: 'rgba(226,232,240,0.4)' },
];

function getSvgRoutePath(
  destination: NightDestination,
  wallTrack: NightWallTrack
): { d: string; endX: number; endY: number; carX: number; carY: number } {
  const hallOffset = wallTrack === 'left_wall' ? -14 : wallTrack === 'right_wall' ? 14 : 0;
  const startX = 110;
  const startY = 178 + (wallTrack === 'left_wall' ? -10 : wallTrack === 'right_wall' ? 10 : 0);
  const hallY = 178 + hallOffset;

  switch (destination) {
    case 'bathroom': {
      const turnX = 275 + hallOffset;
      return {
        d: `M ${startX} ${startY} L ${turnX} ${hallY} L ${turnX} 92`,
        endX: turnX,
        endY: 84,
        carX: 215,
        carY: hallY,
      };
    }
    case 'kitchen': {
      const turnX = 415 + hallOffset;
      return {
        d: `M ${startX} ${startY} L ${turnX} ${hallY} L ${turnX} 274`,
        endX: turnX,
        endY: 282,
        carX: 300,
        carY: hallY,
      };
    }
    case 'living_room': {
      return {
        d: `M ${startX} ${startY} L 475 ${hallY} L 475 110`,
        endX: 475,
        endY: 102,
        carX: 335,
        carY: hallY,
      };
    }
    case 'front_hall': {
      return {
        d: `M ${startX} ${startY} L 545 ${hallY}`,
        endX: 552,
        endY: hallY,
        carX: 365,
        carY: hallY,
      };
    }
  }
}

export function NightLightPath({
  pathState,
  largeText,
  onChangePath,
  onSpeakWalkGuide,
}: NightLightPathProps) {
  const tone =
    COLOR_TONES.find((t) => t.id === pathState.colorTone) ?? COLOR_TONES[0];
  const destInfo =
    DESTINATIONS.find((d) => d.id === pathState.destination) ?? DESTINATIONS[0];
  const routeGeom = getSvgRoutePath(pathState.destination, pathState.wallTrack);
  const opacityScale = Math.max(0.28, pathState.brightness / 100);

  const toggleDirection = (mode: NightDirectionMode) => {
    onChangePath({ directionMode: mode, enabled: true });
  };

  return (
    <section
      id="night-path"
      aria-labelledby="night-path-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300 mb-1">
            <Footprints className="w-4 h-4" aria-hidden="true" />
            <span>Nighttime Floor Guidance</span>
          </div>
          <h2
            id="night-path-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Night Light Path &amp; Changeable Direction
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mt-1">
            ECO-CAR AI projects gentle floor arrows along your chosen side of the hallway for safe walking in the dark
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onSpeakWalkGuide}
            className="min-h-[52px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            Speak Walk Guide
          </button>

          <button
            type="button"
            onClick={() => onChangePath({ enabled: !pathState.enabled })}
            className={`min-h-[52px] px-6 py-2.5 rounded-xl font-bold text-base inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              pathState.enabled
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600'
            }`}
          >
            <Lightbulb className="w-5 h-5" aria-hidden="true" />
            {pathState.enabled ? 'Night Path: ON' : 'Night Path: OFF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-stretch">
        {/* Interactive Home Floor Plan Map (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950 text-slate-100 rounded-2xl p-5 border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-sm font-semibold text-slate-400">
                Active Floor Projection
              </p>
              <p className="text-xl font-bold text-white">
                {pathState.enabled
                  ? `${destInfo.label} · ${
                      pathState.directionMode === 'forward'
                        ? 'Guiding Forward'
                        : 'Guiding Back to Bed'
                    }`
                  : 'Night Light Path is currently Off'}
              </p>
            </div>
            <span className="font-mono-tabular text-sm text-amber-300">
              {destInfo.steps}
            </span>
          </div>

          {/* Crisp SVG Home Layout */}
          <div className="w-full overflow-hidden rounded-xl bg-slate-900/90 border border-slate-800 p-2">
            <svg
              viewBox="0 0 600 330"
              className="w-full h-auto"
              role="img"
              aria-label={`Interactive home floor plan showing night light path ${destInfo.label}`}
            >
              {/* Rooms */}
              {/* Bedroom */}
              <rect
                x="18"
                y="24"
                width="170"
                height="282"
                rx="12"
                fill="#1E293B"
                stroke="#334155"
                strokeWidth="2"
              />
              <text x="34" y="52" fill="#94A3B8" fontSize="14" fontWeight="700">
                BEDROOM
              </text>
              {/* Bed graphic */}
              <rect
                x="34"
                y="112"
                width="74"
                height="120"
                rx="8"
                fill="#0F172A"
                stroke="#475569"
                strokeWidth="2"
              />
              <rect x="40" y="122" width="26" height="44" rx="4" fill="#334155" />
              <rect x="40" y="176" width="26" height="44" rx="4" fill="#334155" />
              <text x="52" y="252" fill="#CBD5E1" fontSize="13" fontWeight="600">
                Your Bed
              </text>

              {/* Bathroom */}
              <rect
                x="208"
                y="24"
                width="145"
                height="112"
                rx="12"
                fill={
                  pathState.enabled && pathState.destination === 'bathroom'
                    ? '#172554'
                    : '#1E293B'
                }
                stroke={
                  pathState.enabled && pathState.destination === 'bathroom'
                    ? tone.stroke
                    : '#334155'
                }
                strokeWidth="2"
              />
              <text x="226" y="54" fill="#E2E8F0" fontSize="14" fontWeight="700">
                BATHROOM
              </text>

              {/* Living Room */}
              <rect
                x="372"
                y="24"
                width="208"
                height="112"
                rx="12"
                fill={
                  pathState.enabled && pathState.destination === 'living_room'
                    ? '#172554'
                    : '#1E293B'
                }
                stroke={
                  pathState.enabled && pathState.destination === 'living_room'
                    ? tone.stroke
                    : '#334155'
                }
                strokeWidth="2"
              />
              <text x="392" y="54" fill="#E2E8F0" fontSize="14" fontWeight="700">
                LIVING ROOM
              </text>

              {/* Hallway Corridor */}
              <rect
                x="188"
                y="148"
                width="392"
                height="60"
                rx="6"
                fill="#0F172A"
                stroke="#334155"
                strokeWidth="2"
              />
              <text x="200" y="164" fill="#64748B" fontSize="11" fontWeight="600">
                HALLWAY CORRIDOR (LEFT / CENTER / RIGHT TRACK)
              </text>

              {/* Kitchen */}
              <rect
                x="335"
                y="222"
                width="175"
                height="84"
                rx="12"
                fill={
                  pathState.enabled && pathState.destination === 'kitchen'
                    ? '#172554'
                    : '#1E293B'
                }
                stroke={
                  pathState.enabled && pathState.destination === 'kitchen'
                    ? tone.stroke
                    : '#334155'
                }
                strokeWidth="2"
              />
              <text x="355" y="250" fill="#E2E8F0" fontSize="14" fontWeight="700">
                KITCHEN
              </text>

              {/* Front Hall */}
              <rect
                x="525"
                y="148"
                width="55"
                height="60"
                rx="6"
                fill={
                  pathState.enabled && pathState.destination === 'front_hall'
                    ? '#172554'
                    : '#1E293B'
                }
                stroke={
                  pathState.enabled && pathState.destination === 'front_hall'
                    ? tone.stroke
                    : '#475569'
                }
                strokeWidth="2"
              />
              <text x="531" y="182" fill="#E2E8F0" fontSize="11" fontWeight="700">
                DOOR
              </text>

              {/* Illuminated Night Light Floor Path */}
              {pathState.enabled && (
                <g style={{ opacity: opacityScale }}>
                  {/* Soft floor glow under path */}
                  <path
                    d={routeGeom.d}
                    fill="none"
                    stroke={tone.glow}
                    strokeWidth="24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Animated directional stepping strip */}
                  <path
                    d={routeGeom.d}
                    fill="none"
                    stroke={tone.stroke}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="14 10"
                    className={
                      pathState.directionMode === 'forward'
                        ? 'animate-path-forward'
                        : 'animate-path-return'
                    }
                  />
                  {/* Destination beacon */}
                  <circle
                    cx={routeGeom.endX}
                    cy={routeGeom.endY}
                    r="11"
                    fill={tone.stroke}
                  />
                  <circle
                    cx={110}
                    cy={178}
                    r="8"
                    fill="#38BDF8"
                  />

                  {/* ECO-CAR AI Rover Position */}
                  <g transform={`translate(${routeGeom.carX - 18}, ${routeGeom.carY - 14})`}>
                    <rect
                      x="0"
                      y="0"
                      width="36"
                      height="28"
                      rx="10"
                      fill="#F8FAFC"
                      stroke="#0F766E"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={pathState.directionMode === 'forward' ? 25 : 11}
                      cy="10"
                      r="3.2"
                      fill={tone.stroke}
                    />
                    <circle
                      cx={pathState.directionMode === 'forward' ? 25 : 11}
                      cy="18"
                      r="3.2"
                      fill={tone.stroke}
                    />
                  </g>
                </g>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-slate-300">
            <span>
              Wall Alignment:{' '}
              <strong className="text-white">
                {WALL_TRACKS.find((w) => w.id === pathState.wallTrack)?.label}
              </strong>
            </span>
            <span className="font-mono-tabular">
              Brightness: <strong className="text-white">{pathState.brightness}%</strong>
            </span>
          </div>
        </div>

        {/* Direction & Destination Controls (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          {/* 1. Destination Selection */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
              1. Choose Walking Destination
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DESTINATIONS.map((dest) => {
                const selected = pathState.destination === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => onChangePath({ destination: dest.id, enabled: true })}
                    className={`min-h-[54px] px-4 py-3 rounded-xl border text-left font-bold transition-colors cursor-pointer ${
                      largeText ? 'text-lg' : 'text-base'
                    } ${
                      selected
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {dest.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Changeable Arrow Direction */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
              2. Change Path Arrow Direction
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => toggleDirection('forward')}
                className={`min-h-[54px] px-4 py-3 rounded-xl border font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  pathState.directionMode === 'forward'
                    ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                }`}
              >
                Away from Bed
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => toggleDirection('return_to_bed')}
                className={`min-h-[54px] px-4 py-3 rounded-xl border font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  pathState.directionMode === 'return_to_bed'
                    ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700'
                }`}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                Return to Bed
              </button>
            </div>
          </div>

          {/* 3. Corridor Side / Path Shift */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Compass className="w-5 h-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              3. Shift Path Side (Wall Handrail vs Center)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {WALL_TRACKS.map((track) => {
                const active = pathState.wallTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onChangePath({ wallTrack: track.id, enabled: true })}
                    className={`min-h-[52px] px-3 py-2 rounded-xl border font-bold text-sm sm:text-base transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {track.label.replace(' Handrail', '').replace(' Guide', '')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Color Tone & Brightness */}
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              {COLOR_TONES.map((item) => {
                const active = pathState.colorTone === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangePath({ colorTone: item.id, enabled: true })}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: item.stroke }}
                      aria-hidden="true"
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <label
                htmlFor="night-path-brightness"
                className="text-base font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                Floor Brightness
              </label>
              <input
                id="night-path-brightness"
                type="range"
                min={20}
                max={100}
                step={10}
                value={pathState.brightness}
                onChange={(e) => onChangePath({ brightness: Number(e.target.value), enabled: true })}
                className="flex-1 h-3 accent-amber-500 cursor-pointer"
              />
              <span className="font-mono-tabular font-bold text-base w-12 text-right text-slate-900 dark:text-white">
                {pathState.brightness}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
