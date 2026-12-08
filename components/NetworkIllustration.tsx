"use client";

/**
 * Animated SVG network illustration for the hero section.
 * Shows connected devices, nodes, and data packets flowing between them.
 * Lightweight, responsive, and theme-aware using CSS custom properties.
 */
export default function NetworkIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      <svg
        viewBox="0 0 400 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Animated gradient defs */}
        <defs>
          <linearGradient id="nc-link-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--nc-accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--nc-accent)" stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id="nc-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--nc-accent)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--nc-accent)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="nc-packet-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--nc-gradient-from)" />
            <stop offset="100%" stopColor="var(--nc-gradient-to)" />
          </linearGradient>
        </defs>

        {/* Background glow */}
        <circle cx="200" cy="160" r="140" fill="url(#nc-glow)" />

        {/* Connection lines */}
        <g stroke="url(#nc-link-grad)" strokeWidth="1.5">
          {/* Central hub to outer nodes */}
          <line x1="200" y1="160" x2="100" y2="80" />
          <line x1="200" y1="160" x2="300" y2="80" />
          <line x1="200" y1="160" x2="80" y2="200" />
          <line x1="200" y1="160" x2="320" y2="200" />
          <line x1="200" y1="160" x2="140" y2="270" />
          <line x1="200" y1="160" x2="260" y2="270" />
          {/* Inter-node connections */}
          <line x1="100" y1="80" x2="300" y2="80" />
          <line x1="80" y1="200" x2="140" y2="270" />
          <line x1="320" y1="200" x2="260" y2="270" />
          <line x1="100" y1="80" x2="80" y2="200" />
          <line x1="300" y1="80" x2="320" y2="200" />
        </g>

        {/* Data packets traveling along links */}
        <g>
          {/* Packet 1: hub → top-left */}
          <circle r="3.5" fill="url(#nc-packet-grad)">
            <animateMotion
              dur="3s"
              repeatCount="indefinite"
              path="M200,160 L100,80"
            />
          </circle>
          {/* Packet 2: hub → top-right */}
          <circle r="3" fill="url(#nc-packet-grad)">
            <animateMotion
              dur="2.5s"
              repeatCount="indefinite"
              path="M200,160 L300,80"
              begin="0.8s"
            />
          </circle>
          {/* Packet 3: top-left → top-right */}
          <circle r="2.5" fill="url(#nc-packet-grad)" opacity="0.8">
            <animateMotion
              dur="4s"
              repeatCount="indefinite"
              path="M100,80 L300,80"
              begin="1.5s"
            />
          </circle>
          {/* Packet 4: hub → bottom-left */}
          <circle r="3" fill="url(#nc-packet-grad)">
            <animateMotion
              dur="3.5s"
              repeatCount="indefinite"
              path="M200,160 L140,270"
              begin="0.3s"
            />
          </circle>
          {/* Packet 5: hub → right */}
          <circle r="2.5" fill="url(#nc-packet-grad)" opacity="0.7">
            <animateMotion
              dur="2.8s"
              repeatCount="indefinite"
              path="M200,160 L320,200"
              begin="1.8s"
            />
          </circle>
        </g>

        {/* Central router/hub */}
        <g>
          <circle
            cx="200"
            cy="160"
            r="24"
            fill="var(--nc-accent-soft)"
            stroke="var(--nc-accent)"
            strokeWidth="2"
          />
          <circle
            cx="200"
            cy="160"
            r="16"
            fill="none"
            stroke="var(--nc-accent)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 200 160"
              to="360 200 160"
              dur="12s"
              repeatCount="indefinite"
            />
          </circle>
          {/* Router icon inside hub */}
          <path
            d="M194 157l6 3-6 3v-6z"
            fill="var(--nc-accent)"
            opacity="0.9"
          />
          <path
            d="M206 163l-6-3 6-3v6z"
            fill="var(--nc-accent)"
            opacity="0.6"
          />
        </g>

        {/* Node: Computer (top-left) */}
        <g>
          <rect
            x="80"
            y="60"
            width="40"
            height="28"
            rx="4"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          <rect x="88" y="66" width="24" height="14" rx="2" fill="var(--nc-accent-soft)" />
          <line x1="100" y1="88" x2="100" y2="94" stroke="var(--nc-accent)" strokeWidth="1.5" />
          <line x1="90" y1="94" x2="110" y2="94" stroke="var(--nc-accent)" strokeWidth="1.5" />
          {/* Pulse */}
          <circle cx="100" cy="74" r="4" fill="var(--nc-accent)" opacity="0">
            <animate
              attributeName="opacity"
              values="0;0.5;0"
              dur="2.5s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="r"
              values="2;8;2"
              dur="2.5s"
              repeatCount="indefinite"
            />
          </circle>
        </g>

        {/* Node: Server (top-right) */}
        <g>
          <rect
            x="280"
            y="60"
            width="40"
            height="32"
            rx="4"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          <line x1="288" y1="72" x2="312" y2="72" stroke="var(--nc-accent)" strokeWidth="1" opacity="0.5" />
          <line x1="288" y1="80" x2="312" y2="80" stroke="var(--nc-accent)" strokeWidth="1" opacity="0.5" />
          <circle cx="292" cy="67" r="1.5" fill="var(--nc-accent)">
            <animate
              attributeName="opacity"
              values="1;0.3;1"
              dur="1.5s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="292" cy="76" r="1.5" fill="var(--nc-accent)" opacity="0.6" />
          <circle cx="292" cy="85" r="1.5" fill="var(--nc-accent)" opacity="0.3" />
        </g>

        {/* Node: Phone/mobile (left) */}
        <g>
          <rect
            x="60"
            y="185"
            width="22"
            height="34"
            rx="4"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          <rect x="64" y="190" width="14" height="20" rx="1" fill="var(--nc-accent-soft)" />
          <circle cx="71" cy="215" r="1.5" fill="var(--nc-accent)" opacity="0.5" />
        </g>

        {/* Node: Cloud (right) */}
        <g>
          <path
            d="M305 190a12 12 0 0120 8h4a8 8 0 010 16h-36a10 10 0 010-20 10 10 0 0112-4z"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          {/* Cloud data lines */}
          <line x1="305" y1="204" x2="318" y2="204" stroke="var(--nc-accent)" strokeWidth="1" opacity="0.3" />
          <line x1="305" y1="208" x2="315" y2="208" stroke="var(--nc-accent)" strokeWidth="1" opacity="0.3" />
        </g>

        {/* Node: Laptop (bottom-left) */}
        <g>
          <path
            d="M118 258h44l6 12H112l6-12z"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.2"
          />
          <rect
            x="122"
            y="240"
            width="36"
            height="22"
            rx="3"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          <rect x="126" y="244" width="28" height="14" rx="1.5" fill="var(--nc-accent-soft)" />
        </g>

        {/* Node: Monitor (bottom-right) */}
        <g>
          <rect
            x="240"
            y="252"
            width="42"
            height="28"
            rx="4"
            fill="var(--nc-surface)"
            stroke="var(--nc-accent)"
            strokeWidth="1.5"
          />
          <rect x="246" y="257" width="30" height="16" rx="2" fill="var(--nc-accent-soft)" />
          <line x1="261" y1="280" x2="261" y2="286" stroke="var(--nc-accent)" strokeWidth="1.5" />
          <line x1="251" y1="286" x2="271" y2="286" stroke="var(--nc-accent)" strokeWidth="1.5" />
        </g>

        {/* Decorative dots */}
        <circle cx="160" cy="120" r="2" fill="var(--nc-accent)" opacity="0.2" />
        <circle cx="240" cy="120" r="1.5" fill="var(--nc-accent)" opacity="0.15" />
        <circle cx="180" cy="230" r="2" fill="var(--nc-accent)" opacity="0.15" />
        <circle cx="230" cy="220" r="1.5" fill="var(--nc-accent)" opacity="0.1" />
      </svg>
    </div>
  );
}
