interface SwatchesProps {
  colors: string[];
}

export function Swatches({ colors }: SwatchesProps) {
  return (
    <span className="palette" aria-hidden="true">
      {colors.map((color, idx) => (
        <i key={`${color}-${idx}`} style={{ background: color }} />
      ))}
    </span>
  );
}
