import React, { useRef, useState } from 'react';

interface TouchControlsProps {
  visible: boolean;
  onJoystickMove: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
}

export function TouchControls({
  visible,
  onJoystickMove,
  onLookDelta,
}: TouchControlsProps) {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyOrigin = useRef<{ x: number; y: number } | null>(null);
  const lookLast = useRef<{ id: number; x: number; y: number } | null>(null);

  if (!visible) return null;

  const maxRadius = 38;

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOrigin.current) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    joyOrigin.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  const updateJoystick = (cx: number, cy: number) => {
    if (!joyOrigin.current) return;
    const dx = cx - joyOrigin.current.x;
    const dy = cy - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;
    setKnobOffset({ x: ox, y: oy });
    onJoystickMove(ox / maxRadius, oy / maxRadius);
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookLast.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lookLast.current || lookLast.current.id !== e.pointerId) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current.x = e.clientX;
    lookLast.current.y = e.clientY;
    onLookDelta(dx, dy);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookLast.current && lookLast.current.id === e.pointerId) {
      lookLast.current = null;
    }
  };

  return (
    <>
      {/* Right-half invisible touch look pad */}
      <div
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        className="fixed right-0 top-14 bottom-24 left-1/2 z-10 touch-none"
      />

      {/* Left-bottom Virtual Joystick */}
      <div
        data-testid="touch-joystick"
        onPointerDown={handleJoyStart}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        className="fixed bottom-5 left-5 z-20 flex h-24 w-24 touch-none items-center justify-center rounded-full border border-[#f5d59c]/35 bg-[#1b120b]/55"
      >
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="h-10 w-10 rounded-full border border-[#f5d59c]/70 bg-[#d88d3a]/85 shadow"
        />
      </div>
    </>
  );
}
