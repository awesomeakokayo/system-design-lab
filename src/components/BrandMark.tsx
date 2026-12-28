export default function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" focusable="false">
        <path d="M9 8.5h8.5a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4H26" stroke="#0b1622" strokeWidth="2.2" strokeLinecap="square" />
        <path d="M9 23.5h4.5a4 4 0 0 0 4-4v-7" stroke="#165dff" strokeWidth="2.2" strokeLinecap="square" />
        <rect x="3.5" y="4.5" width="7" height="7" fill="#0b1622" />
        <rect x="21.5" y="20.5" width="7" height="7" fill="#0b1622" />
        <rect x="3.5" y="20.5" width="7" height="7" fill="#165dff" />
        <rect x="21.5" y="4.5" width="7" height="7" fill="#165dff" />
        <rect x="13.25" y="13.25" width="5.5" height="5.5" fill="#ffd43b" stroke="#0b1622" strokeWidth="1.6" />
      </svg>
    </span>
  );
}
