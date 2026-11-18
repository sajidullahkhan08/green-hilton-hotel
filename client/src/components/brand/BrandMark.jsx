export default function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Green Hilton Hotel"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="64" height="64" fill="#16231E" />
      <path d="M10 46 26 19l8 13 5-7 15 21Z" fill="#E7EBE3" />
      <path d="M10 46h44" stroke="#A9B2A6" strokeWidth="1.5" />
      <circle cx="46" cy="16" r="4" fill="#D4622B" />
    </svg>
  );
}
