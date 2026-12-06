export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient
            id="logoGrad"
            x1="0"
            y1="32"
            x2="32"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#f59e0b" />
            <stop offset="0.5" stopColor="#ec4899" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#logoGrad)" />
        <rect
          x="7"
          y="7"
          width="18"
          height="18"
          rx="5"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
        />
        <circle cx="16" cy="16" r="4.2" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="21.2" cy="10.8" r="1.2" fill="#fff" />
      </svg>
      <span className="bg-linear-to-r from-pink-500 via-purple-500 to-orange-400 bg-clip-text text-xl font-bold text-transparent">
        Insta Clone
      </span>
    </span>
  );
}