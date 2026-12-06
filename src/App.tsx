import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { StartPanel } from './components/StartPanel';
import { TouchControls } from './components/TouchControls';
import { ChaiEngine, type EngineHudState } from './sim/ChaiEngine';
import { tapriAudio } from './sim/audio';
import { DEFAULT_SHOP_NAME, MENU_ITEMS, resolveShopName } from './sim/worldLogic';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ChaiEngine | null>(null);

  const [phase, setPhase] = useState<'title' | 'playing'>('title');
  const [shopName, setShopName] = useState(DEFAULT_SHOP_NAME);
  const [soundOn, setSoundOn] = useState(true);
  const [isTouchViewport, setIsTouchViewport] = useState(false);

  const [hud, setHud] = useState<EngineHudState>({
    areaName: 'Bazaar Street',
    promptText: null,
    heldItemName: null,
    earnings: 0,
    inspectedItem: null,
    pointerLocked: false,
    toastText: null,
  });

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth <= 820;
      setIsTouchViewport(hasTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new ChaiEngine(container, shopName, {
      onHudChange: (next) => setHud(next),
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.setActive(true);
      setPhase('playing');
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = 'title';
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
      tapriAudio.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setShopName(shopName);
  }, [shopName]);

  const handleStart = useCallback(() => {
    const clean = resolveShopName(shopName);
    setShopName(clean);
    engineRef.current?.setShopName(clean);
    engineRef.current?.setActive(true);
    setPhase('playing');
    document.body.dataset.state = 'playing';
    if (soundOn) {
      tapriAudio.setEnabled(true, true);
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [shopName, soundOn]);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      tapriAudio.setEnabled(next, true);
      return next;
    });
  }, []);

  const handleInteract = useCallback(() => {
    tapriAudio.unlock();
    engineRef.current?.triggerInteract();
  }, []);

  const displayShopName = resolveShopName(shopName);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1b120b]">
      {/* Fullscreen Three.js WebGL Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Title Screen Panel */}
      {phase === 'title' && (
        <StartPanel
          shopName={shopName}
          onChangeShopName={setShopName}
          onStart={handleStart}
        />
      )}

      {/* Minimal First-Person HUD */}
      {phase === 'playing' && (
        <>
          {/* Top-Left: Area Name + Cash Earnings */}
          <div className="pointer-events-none fixed left-4 top-4 z-20 flex flex-wrap items-center gap-2">
            <div
              data-testid="hud-area-name"
              className="rounded-md border border-[#e6c282]/35 bg-[#1b120b]/82 px-3 py-1.5 text-xs font-semibold tracking-wider text-[#f6e6c3] uppercase"
            >
              {hud.areaName}
            </div>
            <div
              data-testid="hud-earnings"
              className="rounded-md border border-[#e6c282]/35 bg-[#1b120b]/82 px-3 py-1.5 font-mono-num text-xs font-bold text-[#ffd275]"
            >
              Cash: Rs {hud.earnings}
            </div>
          </div>

          {/* Top-Right: Sound On/Off Button */}
          <div className="fixed right-4 top-4 z-20">
            <button
              type="button"
              data-testid="sound-toggle"
              onClick={handleToggleSound}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#e6c282]/35 bg-[#1b120b]/82 px-3 py-1.5 text-xs font-semibold text-[#f6e6c3] transition-colors hover:bg-[#2a1c11]"
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#f0b44e]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#a99477]" />
              )}
              <span>{soundOn ? 'Sound: On' : 'Sound: Off'}</span>
            </button>
          </div>

          {/* Center Crosshair */}
          <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
            <div
              className={`h-2 w-2 rounded-full transition-transform duration-150 ${
                hud.promptText
                  ? 'scale-150 bg-[#ffd374] ring-2 ring-[#1b120b]/80'
                  : 'bg-[#fff6e5]/75 ring-1 ring-[#1b120b]/60'
              }`}
            />
          </div>

          {/* Contextual Interaction Prompt */}
          {hud.promptText && !hud.inspectedItem && (
            <div className="pointer-events-none fixed inset-x-0 bottom-32 z-20 flex justify-center px-4 sm:bottom-14">
              <button
                type="button"
                data-testid="interact-prompt"
                onClick={handleInteract}
                className="pointer-events-auto cursor-pointer rounded-md border border-[#f1be66]/65 bg-[#1a110a]/88 px-4 py-2 text-sm font-semibold text-[#fff1d2] shadow-lg"
              >
                {hud.promptText}
              </button>
            </div>
          )}

          {/* Held Item Indicator */}
          {hud.heldItemName && (
            <div
              data-testid="held-item-badge"
              className="pointer-events-none fixed left-4 top-14 z-20 rounded-md border border-[#e6c282]/40 bg-[#1b120b]/85 px-3 py-1.5 text-xs font-medium text-[#f5dfb2] sm:left-auto sm:top-auto sm:bottom-4 sm:right-4"
            >
              Holding: <span className="font-bold text-[#ffd275]">{hud.heldItemName}</span>
            </div>
          )}

          {/* Action Toast */}
          {hud.toastText && !hud.inspectedItem && (
            <div className="pointer-events-none fixed left-1/2 top-16 z-20 -translate-x-1/2 rounded-md border border-[#f1be66]/45 bg-[#1b120b]/88 px-3.5 py-1.5 text-xs font-semibold text-[#fbe4b5]">
              {hud.toastText}
            </div>
          )}

          {/* Inspect Card (Receipt / Menu Board / Samosa Case / Object Detail) */}
          {hud.inspectedItem && (
            <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#120b06]/48 p-4">
              <div className="wood-panel w-full max-w-sm rounded-xl border-2 border-[#7b4f2b] p-5 text-[#f8edd4]">
                <div className="flex items-start justify-between gap-3 border-b border-[#5b3a1f] pb-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#f7d890]">
                      {hud.inspectedItem.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.dismissInspection()}
                    className="cursor-pointer rounded p-1 text-[#d1be9a] hover:bg-[#3f2716] hover:text-white"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {hud.inspectedItem.isReceipt ? (
                  <div className="mt-4 rounded border border-[#ccbda0] bg-[#f4ecd8] p-4 font-mono-num text-xs text-[#221c16]">
                    <div className="text-center text-sm font-bold tracking-wide">
                      {displayShopName.toUpperCase()}
                    </div>
                    <div className="mt-0.5 text-center text-[11px] text-[#574c3e]">
                      BILL #1042 · TOKEN #07
                    </div>
                    <div className="my-2.5 border-t border-dashed border-[#8a7c68]" />
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>2x Masala Chai</span>
                        <span>Rs 30.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>2x Hot Samosa</span>
                        <span>Rs 40.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>1x Samosa + Chutney</span>
                        <span>Rs 25.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>1x Tea Biscuits</span>
                        <span>Rs 10.00</span>
                      </div>
                    </div>
                    <div className="my-2.5 border-t border-dashed border-[#8a7c68]" />
                    <div className="flex justify-between text-sm font-bold">
                      <span>TOTAL</span>
                      <span>Rs 105.00</span>
                    </div>
                  </div>
                ) : hud.inspectedItem.isMenu ? (
                  <div className="mt-4 rounded border border-[#72512c] bg-[#192b23] p-4 text-xs text-[#f3e6c6]">
                    <div className="text-center font-display text-sm font-bold tracking-wide text-[#f6e8c3]">
                      {displayShopName.toUpperCase()}
                    </div>
                    <div className="mt-1 text-center text-[11px] font-semibold text-[#e2b04f]">
                      RATE CARD / MENU
                    </div>
                    <div className="mt-3 space-y-1.5">
                      {MENU_ITEMS.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between border-b border-white/10 pb-1 last:border-b-0"
                        >
                          <span>{item.label}</span>
                          <span className="font-mono-num text-[#f5c762]">Rs {item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-[#e6d7b9]">
                      {hud.inspectedItem.description}
                    </p>
                    {hud.inspectedItem.isSamosaCase && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.takeSamosaOntoPlate()}
                        className="mt-4 w-full cursor-pointer rounded-lg border border-[#e0ae53] bg-[#6e451e] py-2 text-xs font-bold tracking-wide text-[#fff6df] hover:bg-[#825224]"
                      >
                        Take Hot Samosa onto Plate
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => engineRef.current?.dismissInspection()}
                  className="mt-4 w-full cursor-pointer rounded-lg border border-[#d6a456] bg-[#9c571c] py-2 text-xs font-bold tracking-wide text-[#fff7e4] hover:bg-[#b26523]"
                >
                  Close (E / Esc)
                </button>
              </div>
            </div>
          )}

          {/* Mobile Virtual Joystick & Touch Look */}
          <TouchControls
            visible={isTouchViewport && !hud.inspectedItem}
            onJoystickMove={(x, y) => engineRef.current?.setJoystick(x, y)}
            onLookDelta={(dx, dy) => engineRef.current?.applyTouchLookDelta(dx, dy)}
          />
        </>
      )}
    </div>
  );
}
