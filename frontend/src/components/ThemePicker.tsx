import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from '@phosphor-icons/react';
import { COLOR_THEMES } from '../lib/themes';
import { useTheme } from '../lib/theme';

/** Theme picker: a palette button in the header that opens a small
 *  glass menu with the seven colour themes. One tap switches the
 *  theme; the choice persists in localStorage (see lib/theme). */
export function ThemePicker() {
  const { colorTheme, setColorTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open ]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose a colour theme"
        aria-expanded={open}
        aria-haspopup="menu"
        title="Choose a colour theme"
        className="ink-toggle"
      >
        <Palette size={18} aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Colour themes"
          className="card anim-page absolute right-0 top-[calc(100%+8px)] z-50 w-56 p-2"
        >
          {COLOR_THEMES.map((t) => {
            const active = t.id === colorTheme;
            return (
              <button
                key={t.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setColorTheme(t.id);
                  setOpen(false);
                }}
                className="theme-option"
              >
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    background: t.light.bg,
                    borderColor: t.light.borderStrong,
                  }}
                  aria-hidden="true"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: t.light.accent }}
                  />
                </span>
                <span className="flex-1">{t.label}</span>
                {active ? <Check size={16} weight="bold" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
