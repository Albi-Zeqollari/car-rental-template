interface IconProps {
  size?: number;
}

const stroke = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export function WhatsAppIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

export const PhoneIcon = ({ size = 20 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

export const HomeIcon = ({ size = 20 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
  </svg>
);

export const CheckIcon = ({ size = 18 }: IconProps) => (
  <svg {...stroke(size)} strokeWidth={2.5}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const UsersIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <circle cx="9" cy="8" r="4" />
    <path d="M2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6" />
  </svg>
);

export const BedIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M2 18V6M2 14h20v4M22 18v-6a3 3 0 0 0-3-3h-8v5M6 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
  </svg>
);

export const BathIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2" />
  </svg>
);

export const AreaIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />
  </svg>
);

export const PinIcon = ({ size = 18 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const WalkIcon = ({ size = 18 }: IconProps) => (
  <svg {...stroke(size)}>
    <circle cx="13" cy="4" r="2" />
    <path d="m9 21 2-6 3 3v3M7 12l3-4 4 1 2 4 3 1M10 8l-1 5" />
  </svg>
);

export const CarIcon = ({ size = 18 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M5 17H3v-5l2-5h14l2 5v5h-2M5 12h14" />
    <circle cx="7.5" cy="17" r="1.8" />
    <circle cx="16.5" cy="17" r="1.8" />
  </svg>
);

export const CloseIcon = ({ size = 22 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const ChevronLeft = ({ size = 20 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const ChevronRight = ({ size = 20 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const MenuIcon = ({ size = 24 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const GearIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <circle cx="6" cy="5" r="2" />
    <circle cx="12" cy="5" r="2" />
    <circle cx="18" cy="5" r="2" />
    <circle cx="6" cy="19" r="2" />
    <circle cx="12" cy="19" r="2" />
    <path d="M6 7v10M12 7v10M18 7v5H6" />
  </svg>
);

export const FuelIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5" />
  </svg>
);

export const BagIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <rect x="5" y="7" width="14" height="13" rx="2" />
    <path d="M9 7V4h6v3M9 11v5M15 11v5" />
  </svg>
);

export const SnowIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M12 2v20M4.9 6l14.2 12M19.1 6 4.9 18M9 4l3 2 3-2M9 20l3-2 3 2" />
  </svg>
);

export const ShieldIcon = ({ size = 18 }: IconProps) => (
  <svg {...stroke(size)}>
    <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const ClockIcon = ({ size = 16 }: IconProps) => (
  <svg {...stroke(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
