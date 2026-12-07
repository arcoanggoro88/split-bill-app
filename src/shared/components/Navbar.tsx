import React from 'react';
import { useLanguage } from '../../app/providers/LanguageProvider';
import { Language } from '../types/bill.types';

interface NavbarProps {
  variant?: 'onBrand' | 'light';
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'id', label: 'ID' },
  { code: 'en', label: 'EN' },
];

/**
 * Top navigation bar displaying the `splitz.` wordmark and compact typographic ID | EN pill toggle.
 * Never uses flag emojis or globe icons.
 */
export const Navbar: React.FC<NavbarProps> = ({ variant = 'onBrand' }) => {
  const { language, setLanguage, t } = useLanguage();

  const isOnBrand = variant === 'onBrand';

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-h-[36px]">
        <span
          className={`text-xl font-extrabold tracking-tight lowercase select-none ${
            isOnBrand ? 'text-white' : 'text-zinc-900'
          }`}
        >
          {t.common.brand}
        </span>
      </div>

      <div
        role="group"
        aria-label="Language switcher"
        className={`inline-flex items-center gap-0.5 rounded-full p-0.5 ${
          isOnBrand
            ? 'bg-white/15 border border-white/15'
            : 'bg-zinc-100 border border-zinc-200/80'
        }`}
      >
        {LANGUAGES.map(({ code, label }) => {
          const active = language === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLanguage(code)}
              aria-pressed={active}
              className={`min-w-[32px] h-[26px] px-2 rounded-full text-[10px] font-bold uppercase tracking-wide transition-colors duration-150 cursor-pointer ${
                active
                  ? isOnBrand
                    ? 'bg-white text-orange-700'
                    : 'bg-orange-600 text-white'
                  : isOnBrand
                    ? 'text-orange-100 hover:text-white'
                    : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
