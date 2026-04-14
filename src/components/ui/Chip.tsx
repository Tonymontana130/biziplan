interface ChipProps {
  label: string
  onRemove?: () => void
  className?: string
}

export function Chip({ label, onRemove, className = '' }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 font-medium ${className}`}
    >
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 text-gray-400 hover:text-gray-600 leading-none"
          aria-label={`Quitar ${label}`}
        >
          ×
        </button>
      )}
    </span>
  )
}
