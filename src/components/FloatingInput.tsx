import { type ReactNode, useState } from 'react';

interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  autoComplete?: string;
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
  rightAdornment?: ReactNode;
}

export function FloatingInput({
  id,
  label,
  type = 'text',
  value,
  autoComplete,
  disabled = false,
  error,
  onChange,
  rightAdornment,
}: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;

  return (
    <div>
      <div
        className={`group relative rounded-2xl border bg-[#FFF9FC]/85 transition-all duration-200 ${
          error
            ? 'border-[#A66F91] shadow-[0_0_0_3px_rgba(166,111,145,0.12)]'
            : focused
            ? 'border-[#A66F91] bg-white shadow-[0_10px_28px_-14px_rgba(48,33,61,0.18),0_0_0_3px_rgba(233,221,243,0.7)]'
            : 'border-[#C9B8D8]/85 hover:border-[#B99ACB]'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        <input
          id={id}
          type={type}
          value={value}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder=" "
          aria-invalid={Boolean(error)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          className={`peer w-full rounded-2xl bg-transparent pb-2.5 pt-6 text-sm text-[#30213D] focus:outline-none ${
            rightAdornment ? 'pl-4 pr-12' : 'px-4'
          }`}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-4 origin-left transition-all duration-200 ${
            floated
              ? 'top-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A66F91]'
              : 'top-1/2 -translate-y-1/2 text-sm font-normal text-[#30213D]/52'
          }`}
        >
          {label}
        </label>
        {rightAdornment && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
            {rightAdornment}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 pl-1 text-xs text-[#A66F91]">{error}</p>
      )}
    </div>
  );
}
