import React from 'react';
import { Check, HelpCircle, X } from 'lucide-react';
import { Station } from '../state/types';
import { useT } from '../i18n/useT';

interface MapFallbackSVGProps {
  stations: Station[];
  selectedStationId: string | null;
  onSelectStation: (stationId: string) => void;
  focusKey?: number;
}

export const MapFallbackSVG: React.FC<MapFallbackSVGProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
}) => {
  const { t, lang } = useT();

  return (
    <svg
      viewBox="0 0 390 540"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full select-none block"
      role="img"
      aria-label={t.home.mapSchematicLabel}
    >
      {/* Off-white Jaipur canvas */}
      <rect x="0" y="0" width="390" height="540" fill="#F5F7F5" />

      {/* Central Park / Ram Niwas Garden sage shape */}
      <path
        d="M 155 185 Q 192 168 214 195 Q 208 224 178 220 Q 150 212 155 185 Z"
        fill="#78A88B"
        fillOpacity="0.22"
      />

      {/* Jal Mahal subtle water shape */}
      <ellipse cx="315" cy="96" rx="30" ry="15" fill="#E3E8E4" />

      {/* Major Jaipur arterial roads */}
      <path
        d="M 10 265 L 115 215 L 198 180 L 268 145 L 350 82"
        stroke="#DCE2DD"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 192 50 L 198 180 L 228 275 L 274 370"
        stroke="#DCE2DD"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 198 180 L 245 248 L 276 320"
        stroke="#E3E8E4"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 16 172 L 118 176 L 198 180"
        stroke="#E3E8E4"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 55 88 L 68 232 L 135 340"
        stroke="#E3E8E4"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* User location (forest-green dot with soft ring) */}
      <g transform="translate(152, 196)">
        <circle r="14" fill="#174D38" fillOpacity="0.14" />
        <circle r="6" fill="#174D38" stroke="#FFFFFF" strokeWidth="2" />
      </g>

      {/* Station pins (labels appear ONLY for selected pin) */}
      {stations.map((st) => {
        const isSelected = st.id === selectedStationId;
        const colors =
          st.status === 'available'
            ? { fill: '#EDF6F0', stroke: '#1F7A4D', text: '#1F7A4D' }
            : st.status === 'unverified'
              ? { fill: '#FBF5EA', stroke: '#B7791F', text: '#B7791F' }
              : { fill: '#FCEEEA', stroke: '#B42318', text: '#B42318' };

        const label = lang === 'hi' ? st.localityHi : st.locality;
        const px = st.mapX;
        const py = Math.round(st.mapY * 1.25 + 32);

        return (
          <g
            key={st.id}
            transform={`translate(${px}, ${py})`}
            onClick={() => onSelectStation(st.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectStation(st.id);
              }
            }}
            tabIndex={0}
            role="button"
            aria-label={`${lang === 'hi' ? st.nameHi : st.name} (${label})`}
            aria-pressed={isSelected}
            className="cursor-pointer focus:outline-none"
          >
            <circle r="22" fill="transparent" />
            {isSelected && <circle r="18" fill="none" stroke="#242B27" strokeWidth="2" />}
            <circle r="14" fill={colors.fill} stroke={colors.stroke} strokeWidth="1.5" />
            <g transform="translate(-7, -7)">
              {st.status === 'available' && (
                <Check size={14} strokeWidth={2} color={colors.text} />
              )}
              {st.status === 'unverified' && (
                <HelpCircle size={14} strokeWidth={2} color={colors.text} />
              )}
              {(st.status === 'occupied' || st.status === 'out_of_service') && (
                <X size={14} strokeWidth={2} color={colors.text} />
              )}
            </g>

            {isSelected && (
              <g transform="translate(0, -24)">
                <rect
                  x="-54"
                  y="-16"
                  width="108"
                  height="20"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E3E8E4"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-3"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#242B27"
                  fontFamily="Inter, Noto Sans Devanagari, sans-serif"
                >
                  {label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};
