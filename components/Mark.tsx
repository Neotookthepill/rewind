export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden
      style={{ display: "block" }}
    >
      <rect x="0.75" y="0.75" width="24.5" height="24.5" rx="7.25" stroke="rgba(255,255,255,0.22)" />
      <path d="M6 8.5h12" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M6 13h8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M6 17.5h4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="19.4" cy="17.6" r="2.1" fill="#c6ff3d" />
    </svg>
  );
}
