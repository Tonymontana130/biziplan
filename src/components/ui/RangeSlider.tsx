interface RangeSliderProps {
  label: string
  min: number
  max: number
  value: number | null
  onChange: (v: number | null) => void
  step?: number
}

export function RangeSlider({
  label,
  min,
  max,
  value,
  onChange,
  step = 10,
}: RangeSliderProps) {
  const currentValue = value ?? max

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value)
    onChange(num >= max ? null : num)
  }

  const displayText =
    value === null ? 'Sin límite' : `Hasta ${value}€/persona`

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <label className="text-xs font-medium text-basque-stone uppercase tracking-wide">
          {label}
        </label>
        <span className="text-xs font-semibold text-basque-sea">{displayText}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={currentValue}
        onChange={handleChange}
        className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-basque-sea"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{min}€</span>
        <span>∞</span>
      </div>
    </div>
  )
}
