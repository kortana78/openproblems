export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flex: 'none' }}
    >
      <rect width="40" height="40" fill="#000000" />
      <circle
        cx="20"
        cy="20"
        r="11"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeDasharray="55 14"
      />
      <circle cx="20" cy="20" r="2.6" fill="#ffffff" />
      <rect x="27.4" y="10.4" width="4.2" height="4.2" fill="#ffffff" transform="rotate(45 29.5 12.5)" />
      <rect x="4" y="4" width="32" height="32" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.35" />
    </svg>
  );
}
