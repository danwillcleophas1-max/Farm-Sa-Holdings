export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="20" cy="20" r="20" fill="#065F46" />
      <circle cx="20" cy="20" r="18.5" stroke="#10B981" strokeOpacity="0.35" strokeWidth="1" />
      <path
        d="M20 29V15M20 15C20 11.5 23.5 9.5 27 10C26.5 13.5 24 16 20 16M20 19C20 15.5 16.5 13.5 13 14C13.5 17.5 16 20 20 20"
        stroke="#FACC15"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 29H26" stroke="#A7F3D0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
