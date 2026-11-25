/** Узор 8×8: каждая клетка — одна шестнадцатеричная цифра SHA-256, чем больше цифра, тем плотнее клетка. */
export const HashGlyph = ({ hash, size = 56 }: { hash: string; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 8 8"
    shapeRendering="crispEdges"
    className="text-primary shrink-0 border border-base-300 bg-base-100"
    role="img"
    aria-label="Узор отпечатка"
  >
    {Array.from(hash.slice(2), (digit, index) => (
      <rect
        key={index}
        x={index % 8}
        y={Math.floor(index / 8)}
        width={1}
        height={1}
        fill="currentColor"
        opacity={parseInt(digit, 16) / 15}
      />
    ))}
  </svg>
);
