import type { ArtworkId } from '../game/types';

interface AdArtworkProps {
  artwork: ArtworkId;
}

export function AdArtwork({ artwork }: AdArtworkProps) {
  switch (artwork) {
    case 'kettlo-ice':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#EEF0F2" />
          {/* Ice block */}
          <rect
            x="96"
            y="26"
            width="168"
            height="138"
            rx="18"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <path
            d="M112 46 L138 36 M230 144 L248 130"
            stroke="#696F79"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Kettle inside */}
          <path
            d="M142 74 H214 V134 C214 140 209 144 202 144 H154 C147 144 142 140 142 134 Z"
            fill="#0D0F12"
          />
          <path
            d="M142 104 L118 82 L126 74 L142 90"
            fill="#0D0F12"
          />
          <path
            d="M214 82 H228 C236 82 240 88 240 96 V114 C240 122 236 128 228 128 H214"
            fill="none"
            stroke="#0D0F12"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Temperature tag */}
          <rect
            x="148"
            y="94"
            width="60"
            height="28"
            rx="6"
            fill="#D7192F"
          />
          <text
            x="178"
            y="113"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
            fontSize="13"
            fontWeight="500"
          >
            -12°C
          </text>
          {/* Steam puff */}
          <path
            d="M122 60 C122 50 132 50 132 42"
            fill="none"
            stroke="#D7192F"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'kettlo-tote':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#F3F4F6" />
          {/* Tote bag */}
          <path
            d="M112 66 H216 L208 162 H120 Z"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M140 66 V42 C140 28 188 28 188 42 V66"
            fill="none"
            stroke="#0D0F12"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Pocket kettle peeking out */}
          <rect
            x="146"
            y="48"
            width="42"
            height="34"
            rx="8"
            fill="#F28C1B"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          {/* Boarding pass / sketch card */}
          <rect
            x="188"
            y="84"
            width="86"
            height="58"
            rx="8"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
            transform="rotate(-8 231 113)"
          />
          <line
            x1="200"
            y1="102"
            x2="254"
            y2="95"
            stroke="#D7192F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="202"
            y1="116"
            x2="244"
            y2="111"
            stroke="#696F79"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="164" cy="116" r="6" fill="#D7192F" />
        </svg>
      );

    case 'morrow-platform':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#F3F4F6" />
          {/* Platform clock */}
          <circle
            cx="116"
            cy="78"
            r="34"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <line
            x1="116"
            y1="78"
            x2="116"
            y2="58"
            stroke="#0D0F12"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="116"
            y1="78"
            x2="132"
            y2="84"
            stroke="#D7192F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Open-ear clip ring */}
          <path
            d="M214 54 C244 54 260 76 260 100 C260 124 242 142 218 142"
            fill="none"
            stroke="#0D0F12"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="212" cy="54" r="10" fill="#D7192F" />
          <circle cx="216" cy="142" r="12" fill="#FFFFFF" stroke="#0D0F12" strokeWidth="3" />
          {/* Sound waves letting street in */}
          <path
            d="M174 84 C184 92 184 108 174 116 M160 76 C174 88 174 112 160 124"
            fill="none"
            stroke="#F28C1B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Platform line */}
          <line x1="36" y1="158" x2="324" y2="158" stroke="#0D0F12" strokeWidth="3" />
        </svg>
      );

    case 'morrow-cadence':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#EEF0F2" />
          {/* Field log card */}
          <rect
            x="48"
            y="28"
            width="264"
            height="134"
            rx="16"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <text
            x="70"
            y="58"
            fill="#0D0F12"
            fontFamily="JetBrains Mono, monospace"
            fontSize="13"
            fontWeight="500"
          >
            412 runners · wet track
          </text>
          {/* Bar 1 */}
          <rect x="70" y="76" width="218" height="18" rx="6" fill="#EEF0F2" />
          <rect x="70" y="76" width="204" height="18" rx="6" fill="#D7192F" />
          <text
            x="70"
            y="112"
            fill="#474C55"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
            fontWeight="500"
          >
            94% kept on past mile 4
          </text>
          {/* Bar 2 */}
          <rect x="70" y="124" width="218" height="14" rx="6" fill="#EEF0F2" />
          <rect x="70" y="124" width="186" height="14" rx="6" fill="#0D0F12" />
        </svg>
      );

    case 'pebble-jars':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#EEF0F2" />
          {/* Day 1 jar */}
          <rect
            x="84"
            y="48"
            width="76"
            height="104"
            rx="14"
            fill="#E7CBA8"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <rect
            x="90"
            y="34"
            width="64"
            height="16"
            rx="6"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <text
            x="122"
            y="172"
            textAnchor="middle"
            fill="#474C55"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
            fontWeight="500"
          >
            day 1
          </text>
          {/* Day 30 jar (no separation) */}
          <rect
            x="200"
            y="48"
            width="76"
            height="104"
            rx="14"
            fill="#C98A3D"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <rect
            x="206"
            y="34"
            width="64"
            height="16"
            rx="6"
            fill="#D7192F"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          <path
            d="M224 100 L234 110 L254 88"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="238"
            y="172"
            textAnchor="middle"
            fill="#0D0F12"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
            fontWeight="500"
          >
            day 30
          </text>
        </svg>
      );

    case 'pebble-drip':
      return (
        <svg
          viewBox="0 0 360 190"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <rect width="360" height="190" fill="#F3F4F6" />
          {/* Cutaway jar */}
          <rect
            x="126"
            y="54"
            width="108"
            height="108"
            rx="18"
            fill="#FFFFFF"
            stroke="#0D0F12"
            strokeWidth="3"
          />
          {/* Separated oil top band */}
          <path
            d="M128 74 H232 V92 H128 Z"
            fill="#F28C1B"
          />
          {/* Thick nut paste below */}
          <path
            d="M128 92 H232 V146 C232 154 226 160 218 160 H142 C134 160 128 154 128 146 Z"
            fill="#8A5A3C"
          />
          {/* Lid tilted */}
          <rect
            x="132"
            y="28"
            width="96"
            height="16"
            rx="7"
            fill="#D7192F"
            stroke="#0D0F12"
            strokeWidth="3"
            transform="rotate(-8 180 36)"
          />
          {/* Question mark badge */}
          <circle
            cx="236"
            cy="68"
            r="18"
            fill="#0D0F12"
          />
          <text
            x="236"
            y="74"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="JetBrains Mono, monospace"
            fontSize="18"
            fontWeight="500"
          >
            ?
          </text>
        </svg>
      );
  }
}
