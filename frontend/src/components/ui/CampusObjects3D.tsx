export function BookStack3D({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="b3d-cover1" x1="12" y1="40" x2="66" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C9BFFF" />
          <stop offset="100%" stopColor="#6858D8" />
        </linearGradient>
        <linearGradient id="b3d-cover2" x1="16" y1="20" x2="62" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3C4269" />
          <stop offset="100%" stopColor="#18243A" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="68" rx="26" ry="5" fill="#18243A" fillOpacity="0.12" />
      <path d="M12 46L44 36L68 46L36 56L12 46Z" fill="url(#b3d-cover1)" />
      <path d="M12 46V56L36 66V56L12 46Z" fill="#6858D8" />
      <path d="M36 56V66L68 56V46L36 56Z" fill="#FFFFFF" stroke="#D7D1FF" strokeWidth="1" />
      <path d="M39 58.5L65 50" stroke="#F0E4D9" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M16 26L44 17L65 26L37 35L16 26Z" fill="url(#b3d-cover2)" />
      <path d="M16 26V35L37 44V35L16 26Z" fill="#18243A" />
      <path d="M37 35V44L65 35V26L37 35Z" fill="#F6F7FC" stroke="#D7D1FF" strokeWidth="1" />
      <path d="M27 25.5L44 20L54 24.5L37 30L27 25.5Z" fill="#8B7CF6" fillOpacity="0.9" />
    </svg>
  );
}

export function Calculator3D({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="c3d-body" x1="16" y1="8" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#343B60" />
          <stop offset="100%" stopColor="#18243A" />
        </linearGradient>
      </defs>
      <ellipse cx="36" cy="64" rx="20" ry="4" fill="#18243A" fillOpacity="0.14" />
      <rect x="20" y="12" width="36" height="50" rx="8" fill="#18243A" />
      <rect x="17" y="9" width="36" height="50" rx="8" fill="url(#c3d-body)" stroke="#454568" strokeWidth="1" />
      <path d="M23 10.5H47" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="22" y="15" width="26" height="12" rx="3" fill="#E8F7F0" />
      <rect x="33" y="19.5" width="11" height="3" rx="1.5" fill="#23664E" fillOpacity="0.7" />
      <rect x="22" y="32" width="6" height="5" rx="1.5" fill="#F0EDFF" />
      <rect x="31" y="32" width="6" height="5" rx="1.5" fill="#F0EDFF" />
      <rect x="40" y="32" width="8" height="5" rx="1.5" fill="#8B7CF6" />
      <rect x="22" y="40" width="6" height="5" rx="1.5" fill="#F0EDFF" />
      <rect x="31" y="40" width="6" height="5" rx="1.5" fill="#F0EDFF" />
      <rect x="40" y="40" width="8" height="5" rx="1.5" fill="#6858D8" />
      <rect x="22" y="48" width="15" height="5" rx="1.5" fill="#C9BFFF" />
      <rect x="40" y="48" width="8" height="5" rx="1.5" fill="#8B7CF6" />
    </svg>
  );
}

export function ResourceBox3D({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="box-top" x1="16" y1="16" x2="56" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F0EDFF" />
        </linearGradient>
        <linearGradient id="box-left" x1="14" y1="26" x2="36" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DCD5FF" />
          <stop offset="100%" stopColor="#A99BFA" />
        </linearGradient>
        <linearGradient id="box-right" x1="36" y1="26" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8B7CF6" />
          <stop offset="100%" stopColor="#6858D8" />
        </linearGradient>
      </defs>
      <ellipse cx="36" cy="61" rx="22" ry="4.5" fill="#18243A" fillOpacity="0.12" />
      <path d="M14 27L36 16L58 27L36 38L14 27Z" fill="url(#box-top)" />
      <path d="M14 27V48L36 59V38L14 27Z" fill="url(#box-left)" />
      <path d="M36 38V59L58 48V27L36 38Z" fill="url(#box-right)" />
      <path d="M25 21.5L47 32.5L47 41L41 44V35.5L19 24.5L25 21.5Z" fill="#252B50" fillOpacity="0.82" />
    </svg>
  );
}

export function Notebook3D({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <ellipse cx="36" cy="63" rx="20" ry="4" fill="#18243A" fillOpacity="0.12" />
      <rect x="20" y="13" width="35" height="46" rx="6" fill="#D7D1FF" />
      <rect x="17" y="10" width="35" height="46" rx="6" fill="#FFFFFF" stroke="#D7D1FF" strokeWidth="1.2" />
      <g stroke="#252B50" strokeWidth="2" strokeLinecap="round">
        <path d="M14 18H20" /><path d="M14 26H20" /><path d="M14 34H20" /><path d="M14 42H20" /><path d="M14 50H20" />
      </g>
      <rect x="24" y="18" width="18" height="4" rx="2" fill="#8B7CF6" />
      <rect x="24" y="26" width="22" height="3" rx="1.5" fill="#7D8594" fillOpacity="0.65" />
      <rect x="24" y="33" width="19" height="3" rx="1.5" fill="#7D8594" fillOpacity="0.5" />
      <rect x="24" y="40" width="15" height="3" rx="1.5" fill="#7D8594" fillOpacity="0.5" />
      <g transform="rotate(-18 52 38)">
        <rect x="49" y="16" width="6" height="32" rx="2" fill="#252B50" />
        <rect x="49" y="16" width="6" height="8" rx="2" fill="#8B7CF6" />
        <path d="M49 48L52 54L55 48H49Z" fill="#D7D1FF" />
      </g>
    </svg>
  );
}

export function Backpack3D({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pack-body" x1="18" y1="16" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A99BFA" />
          <stop offset="100%" stopColor="#6858D8" />
        </linearGradient>
      </defs>
      <ellipse cx="36" cy="63" rx="20" ry="4" fill="#18243A" fillOpacity="0.13" />
      {/* Top carry loop */}
      <path d="M30 17C30 12 42 12 42 17" stroke="#252B50" strokeWidth="3.5" strokeLinecap="round" />
      {/* Back depth shell */}
      <rect x="19" y="18" width="36" height="40" rx="12" fill="#6858D8" />
      {/* Main backpack body */}
      <rect x="16" y="16" width="36" height="41" rx="12" fill="url(#pack-body)" />
      {/* Flap highlight */}
      <path d="M18 28C22 33 46 33 50 28" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
      {/* Front pocket */}
      <rect x="21" y="36" width="26" height="15" rx="6" fill="#252B50" />
      <rect x="27" y="40" width="14" height="3" rx="1.5" fill="#C9BFFF" />
      {/* Buckles */}
      <rect x="25" y="29" width="4" height="8" rx="2" fill="#FFFFFF" />
      <rect x="39" y="29" width="4" height="8" rx="2" fill="#FFFFFF" />
    </svg>
  );
}

export function Stationery3D({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <ellipse cx="36" cy="63" rx="18" ry="4" fill="#18243A" fillOpacity="0.12" />
      {/* Pencil & Ruler behind */}
      <g transform="rotate(-14 28 32)">
        <rect x="24" y="10" width="8" height="36" rx="2" fill="#C9BFFF" stroke="#D7D1FF" strokeWidth="1" />
        <line x1="24" y1="18" x2="28" y2="18" stroke="#7D8594" strokeWidth="1.2" />
        <line x1="24" y1="25" x2="29" y2="25" stroke="#7D8594" strokeWidth="1.2" />
        <line x1="24" y1="32" x2="28" y2="32" stroke="#7D8594" strokeWidth="1.2" />
      </g>
      <g transform="rotate(16 45 30)">
        <rect x="41" y="11" width="7" height="32" rx="2" fill="#8B7CF6" />
        <rect x="41" y="11" width="7" height="6" rx="1.5" fill="#F0EDFF" />
      </g>
      {/* Cup holder */}
      <rect x="22" y="30" width="28" height="29" rx="7" fill="#252B50" />
      <ellipse cx="36" cy="30" rx="14" ry="4" fill="#3C4269" />
      <rect x="27" y="40" width="18" height="4" rx="2" fill="#8B7CF6" />
    </svg>
  );
}

export function SoftOrb3D({
  tone = 'lavender',
  className = 'h-10 w-10',
}: {
  tone?: 'lavender' | 'mint' | 'cream';
  className?: string;
}) {
  const id = `orb-${tone}`;
  const stops =
    tone === 'lavender'
      ? ['#E6E0FF', '#8B7CF6', '#6858D8']
      : tone === 'cream'
        ? ['#FFFFFF', '#F0EDFF', '#C9BFFF']
        : ['#F1FBF6', '#B7E4D1', '#56A887'];

  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="55%" stopColor={stops[1]} />
          <stop offset="100%" stopColor={stops[2]} />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill={`url(#${id})`} />
    </svg>
  );
}
