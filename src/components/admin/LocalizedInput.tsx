import type { LocalizedText } from '../../types/cms';

interface LocalizedInputProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
}

/**
 * Bilingual side-by-side FR / EN input field used across all Admin CMS editors.
 */
export function LocalizedInput({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  disabled = false,
}: LocalizedInputProps) {
  const inputClass =
    'w-full px-3 py-2 text-sm bg-white border border-stone-300 focus:border-[var(--color-primary)] focus:outline-none disabled:bg-stone-100 disabled:text-stone-500';

  return (
    <div className="space-y-1.5">
      <div className="text-xs font-semibold text-stone-700">{label}</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-mono-tabular text-stone-500 mb-1">
            FR (Français)
          </label>
          {multiline ? (
            <textarea
              rows={rows}
              disabled={disabled}
              value={value.fr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              disabled={disabled}
              value={value.fr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
        <div>
          <label className="block text-[11px] font-mono-tabular text-stone-500 mb-1">
            EN (English)
          </label>
          {multiline ? (
            <textarea
              rows={rows}
              disabled={disabled}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              disabled={disabled}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className={inputClass}
            />
          )}
        </div>
      </div>
    </div>
  );
}
