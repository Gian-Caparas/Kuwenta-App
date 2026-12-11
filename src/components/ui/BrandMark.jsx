export default function BrandMark({ size = 36, variant = "default", className = "" }) {
  const isOnDark = variant === "onDark";
  return (
    <span
      className={`brand-mark${isOnDark ? " brand-mark--on-dark" : ""}${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width={size} height={size}>
        <rect
          x="4"
          y="4"
          width="192"
          height="192"
          rx="46"
          fill={isOnDark ? "#2a7455" : "#1d5a43"}
          stroke={isOnDark ? "rgba(255, 253, 248, 0.28)" : "none"}
          strokeWidth={isOnDark ? "6" : "0"}
        />
        <rect x="46" y="34" width="28" height="110" rx="14" fill="#fffdf8" />
        <polygon points="46,138 74,138 60,168" fill="#dcece3" />
        <circle cx="60" cy="138" r="4" fill={isOnDark ? "#2a7455" : "#1d5a43"} />
        <path d="M 86 98 L 138 42" stroke="#dcece3" strokeWidth="24" strokeLinecap="round" />
        <path d="M 92 96 L 144 156" stroke={isOnDark ? "#174c38" : "#2a7455"} strokeWidth="26" strokeLinecap="round" />
        <path d="M 92 96 L 144 156" stroke="#8fc8a7" strokeWidth="14" strokeLinecap="round" />
        <rect x="132" y="84" width="34" height="8" rx="4" fill="#dcece3" opacity="0.88" />
        <rect x="140" y="102" width="26" height="8" rx="4" fill="#dcece3" opacity="0.68" />
      </svg>
    </span>
  );
}
