import type { AvatarStyle } from '../types/career';

interface StudentAvatarProps {
  name: string;
  style?: AvatarStyle;
  size?: 'sm' | 'md' | 'lg';
}

const AVATAR_THEMES: Record<AvatarStyle, { bg: string; ring: string; accent: string }> = {
  cobalt: {
    bg: 'bg-gradient-to-br from-cyan-500/40 via-blue-600/25 to-[#090D16]',
    ring: 'border-cyan-400/60',
    accent: 'text-cyan-200',
  },
  emerald: {
    bg: 'bg-gradient-to-br from-emerald-500/40 via-teal-600/25 to-[#090D16]',
    ring: 'border-emerald-400/60',
    accent: 'text-emerald-200',
  },
  indigo: {
    bg: 'bg-gradient-to-br from-violet-500/40 via-indigo-600/25 to-[#090D16]',
    ring: 'border-violet-400/60',
    accent: 'text-violet-200',
  },
  amber: {
    bg: 'bg-gradient-to-br from-amber-500/40 via-orange-600/25 to-[#090D16]',
    ring: 'border-amber-400/60',
    accent: 'text-amber-200',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StudentAvatar({ name, style = 'cobalt', size = 'md' }: StudentAvatarProps) {
  const theme = AVATAR_THEMES[style] ?? AVATAR_THEMES.cobalt;
  const sizeClass =
    size === 'lg'
      ? 'h-16 w-16 text-lg rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 text-xs rounded-lg'
        : 'h-11 w-11 text-sm rounded-xl';

  return (
    <div
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center border font-semibold tracking-tight select-none overflow-hidden ${theme.bg} ${theme.ring} ${theme.accent} ${sizeClass}`}
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 h-full w-full opacity-25"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="24" r="11" fill="currentColor" />
        <path d="M12 56c0-10.5 9-18 20-18s20 7.5 20 18" fill="currentColor" />
      </svg>
      <span className="relative z-10 font-mono">{getInitials(name)}</span>
    </div>
  );
}
