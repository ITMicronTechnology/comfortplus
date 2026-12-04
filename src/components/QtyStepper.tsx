interface QtyStepperProps {
  value: number;
  onChange: (next: number) => void;
  size?: 'default' | 'small';
  ariaLabel?: string;
}

function clampQty(n: number): number {
  if (Number.isNaN(n) || n < 1) n = 1;
  if (n > 9999) n = 9999;
  return Math.round(n);
}

export default function QtyStepper({ value, onChange, size = 'default', ariaLabel = 'Quantity' }: QtyStepperProps) {
  return (
    <div className={`qty-stepper${size === 'small' ? ' small' : ''}`}>
      <button
        type="button"
        className="qty-btn"
        aria-label="Decrease quantity"
        onClick={() => onChange(clampQty(value - 1))}
      >
        −
      </button>
      <input
        type="number"
        className="qty-input"
        min={1}
        step={1}
        inputMode="numeric"
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(clampQty(parseInt(e.target.value, 10)))}
      />
      <button
        type="button"
        className="qty-btn"
        aria-label="Increase quantity"
        onClick={() => onChange(clampQty(value + 1))}
      >
        +
      </button>
    </div>
  );
}
