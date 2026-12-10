import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { DestinationSpot } from '../types/trip';

interface DestinationPlateProps {
  destination: DestinationSpot;
  className?: string;
}

const REGION_PALETTES: Record<
  DestinationSpot['archetype'],
  { bg: string; stroke: string; accent: string }
> = {
  'Coastal Town': { bg: '#EDF1F0', stroke: '#7A9690', accent: '#2E5A50' },
  'Hill Station': { bg: '#EFF2EE', stroke: '#7A9279', accent: '#284B36' },
  'Heritage & Ruins': { bg: '#F3EFE8', stroke: '#A38F76', accent: '#5D4832' },
  'Lakes & Palaces': { bg: '#EEF0F3', stroke: '#7D8B9D', accent: '#30435B' },
  'Mountain Valley': { bg: '#ECEFF1', stroke: '#788896', accent: '#2E3F4F' },
  'River & Spiritual': { bg: '#F2EFEA', stroke: '#9B8C78', accent: '#524536' },
  'Highland Gem': { bg: '#EDF1EE', stroke: '#718A7C', accent: '#1F4232' },
  'Canyon & Fort': { bg: '#F3EDE6', stroke: '#A5836B', accent: '#62412D' },
};

export const DestinationPlate: React.FC<DestinationPlateProps> = ({
  destination,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = REGION_PALETTES[destination.archetype];

  if (destination.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAE6DF] ${className}`}>
        <img
          src={destination.imageUrl}
          alt={destination.imageAlt ?? `${destination.name}, ${destination.state}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Bespoke topographic / architectural elevation plate for destinations beyond the 6 photo slots
  const offset = (destination.topographicSeed % 5) * 14;
  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-5 ${className}`}
      style={{ backgroundColor: palette.bg }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-55"
      >
        <path
          d={`M0,${210 - offset * 0.4} Q95,${145 + offset * 0.3} 195,${185 - offset * 0.2} T400,${160 + offset * 0.3} L400,300 L0,300 Z`}
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.2"
        />
        <path
          d={`M0,${170 + offset * 0.3} Q120,${105 - offset * 0.2} 225,${145 + offset * 0.2} T400,${115 - offset * 0.3}`}
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <path
          d={`M0,${130 - offset * 0.2} Q140,${65 + offset * 0.4} 260,${110 - offset * 0.2} T400,${80 + offset * 0.2}`}
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
          opacity="0.7"
        />
        <circle
          cx={310 - offset}
          cy={72 + offset * 0.3}
          r="24"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
          opacity="0.65"
        />
        <circle
          cx={310 - offset}
          cy={72 + offset * 0.3}
          r="12"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.8"
          opacity="0.5"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs font-mono text-[#57534E]">
        <span>{destination.elevationLabel}</span>
        <Compass className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
      </div>

      <div className="relative z-10">
        <p
          className="font-serif text-2xl font-medium tracking-tight"
          style={{ color: palette.accent }}
        >
          {destination.name}
        </p>
        <p className="text-xs text-[#57534E] mt-0.5">
          {destination.archetype} · {destination.state}
        </p>
      </div>
    </div>
  );
};
