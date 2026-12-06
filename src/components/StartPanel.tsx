import React from 'react';
import { DEFAULT_SHOP_NAME, toDevanagariSignText } from '../sim/worldLogic';

interface StartPanelProps {
  shopName: string;
  onChangeShopName: (name: string) => void;
  onStart: () => void;
}

export function StartPanel({ shopName, onChangeShopName, onStart }: StartPanelProps) {
  const effectiveName = shopName.trim() || DEFAULT_SHOP_NAME;
  const hindiPreview = toDevanagariSignText(effectiveName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#140d07]/58 p-4">
      <form
        onSubmit={handleSubmit}
        className="wood-panel w-full max-w-md rounded-xl border-2 border-[#6e4727] p-6 sm:p-8 text-[#f8edd4]"
      >
        {/* Brass corner rivets */}
        <div className="mb-5 border-b border-[#5b3a1f] pb-4 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#f6d992]">
            Chai Simulator 1.0
          </h1>
          <p className="mt-1.5 text-sm text-[#cbb894]">
            First-person 3D street tapri experience
          </p>
        </div>

        {/* Live miniature signboard preview */}
        <div className="mb-5 rounded-md border-2 border-[#78512e] bg-[#18382d] px-4 py-3 text-center shadow-inner">
          <div className="truncate text-lg font-bold text-[#eab952]">{hindiPreview}</div>
          <div className="mt-0.5 truncate font-display text-sm font-bold tracking-wider text-[#f6ebd0]">
            {effectiveName.toUpperCase()}
          </div>
        </div>

        <label
          htmlFor="shop-name-input"
          className="block text-xs font-bold tracking-[0.14em] text-[#d9be8b]"
        >
          YOUR SHOP NAME
        </label>
        <input
          id="shop-name-input"
          type="text"
          maxLength={28}
          value={shopName}
          onChange={(e) => onChangeShopName(e.target.value)}
          placeholder={DEFAULT_SHOP_NAME}
          className="mt-2 w-full rounded-lg border border-[#744b2a] bg-[#1b1008] px-3.5 py-2.5 text-base font-medium text-[#fdf3dc] placeholder-[#826c52] focus:border-[#e6b355] focus:outline-none"
        />

        <button
          type="submit"
          data-start="true"
          className="mt-6 w-full cursor-pointer rounded-lg border border-[#f5c86b] bg-[#b7681f] px-5 py-3 text-base font-bold tracking-wide text-[#fff7e4] transition-colors hover:bg-[#c97426] active:bg-[#9c5617]"
        >
          Start
        </button>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#baa685]">
          WASD or Joystick to walk · Mouse or Touch to look · E or Tap to inspect &amp; pick up
        </p>
      </form>
    </div>
  );
}
