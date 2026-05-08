'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { clampLevelIndex, LEVEL_DEFINITIONS, STORAGE_KEY } from '@/lib/game/levels';
import type { GameScreen, PrepLane, RecipeId } from '@/lib/game/types';

function inside(x: number, y: number, rect: DOMRect) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(ax - bx, ay - by);
}

function sampleRecipe(pool: readonly RecipeId[]): RecipeId {
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
}

const ORDER_COPY: Record<
  RecipeId,
  {
    label: string;
    emoji: string;
  }
> = {
  grill: { label: 'BURGER STACK', emoji: '🍔' },
  greens: { label: 'CHLORO BOWL', emoji: '🥗' },
  synth: { label: 'SYNTH FIZZ', emoji: '🧪' },
};

function slotForRecipe(recipe: RecipeId): 'left' | 'mid' | 'right' {
  if (recipe === 'grill') return 'left';
  if (recipe === 'greens') return 'mid';
  return 'right';
}

type Trail = { id: number; x: number; y: number };

export function NeonKitchenGame() {
  const [screen, setScreen] = useState<GameScreen>('welcome');
  const [levelIdx, setLevelIdx] = useState(0);

  const [prep, setPrep] = useState<PrepLane>('routing');
  const [recipe, setRecipe] = useState<RecipeId>('grill');
  const [plates, setPlates] = useState(0);
  const [combo, setCombo] = useState(0);
  const [errors, setErrors] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(0);

  const [glitch, setGlitch] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [trails, setTrails] = useState<Trail[]>([]);

  const board = useRef<HTMLDivElement>(null);
  const serve = useRef<HTMLDivElement>(null);
  const grill = useRef<HTMLDivElement>(null);
  const greens = useRef<HTMLDivElement>(null);
  const synth = useRef<HTMLDivElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);

  const drag = useRef<null | { pid: number; x0: number; y0: number; kind: PrepLane }>(null);
  const cookT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tickT = useRef<ReturnType<typeof setInterval>>(undefined);
  const trailId = useRef(0);
  const winLatch = useRef(false);

  const lvl = LEVEL_DEFINITIONS[levelIdx] ?? LEVEL_DEFINITIONS[0];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const n = Number.parseInt(raw, 10);
      if (Number.isFinite(n)) setLevelIdx(clampLevelIndex(n));
    } catch {
      /* empty */
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (tickT.current) {
      clearInterval(tickT.current);
      tickT.current = undefined;
    }
    if (cookT.current) {
      clearTimeout(cookT.current);
      cookT.current = undefined;
    }
  }, []);

  const newOrder = useCallback(() => {
    setRecipe(sampleRecipe(lvl.recipePool));
    setPrep('routing');
  }, [lvl.recipePool]);

  /** Boots a shift for an explicit stage index — avoids stale `levelIdx` when advancing. */
  const kickShift = useCallback(
    (stageIdx: number) => {
      const safe = clampLevelIndex(stageIdx);
      const spec = LEVEL_DEFINITIONS[safe] ?? LEVEL_DEFINITIONS[0];
      winLatch.current = false;
      clearTimers();
      setLevelIdx(safe);
      setRecipe(sampleRecipe(spec.recipePool));
      setPrep('routing');
      setPlates(0);
      setCombo(0);
      setErrors(0);
      setScreen('briefing');
      window.setTimeout(() => {
        setScreen('shift');
        clearTimers();
        setTimeLeftMs(spec.shiftSeconds * 1000);
        tickT.current = setInterval(() => {
          setTimeLeftMs((ms) => (ms <= 420 ? 0 : ms - 420));
        }, 420);
      }, 1800);
    },
    [clearTimers],
  );

  useEffect(() => {
    if (screen !== 'shift') return;
    if (timeLeftMs > 0) return;
    if (plates >= lvl.targetTickets) return;
    clearTimers();
    const t = window.setTimeout(() => {
      setPrep('routing');
      setCombo(0);
      setScreen('shiftFailed');
    }, 300);
    return () => clearTimeout(t);
  }, [clearTimers, lvl.targetTickets, plates, screen, timeLeftMs]);

  useEffect(() => {
    if (screen !== 'shift') return;
    if (plates < lvl.targetTickets) return;
    if (winLatch.current) return;
    winLatch.current = true;
    clearTimers();
    try {
      localStorage.setItem(STORAGE_KEY, String(clampLevelIndex(levelIdx + 1)));
    } catch {
      /* empty */
    }
    setGlitch(true);
    window.setTimeout(() => {
      setGlitch(false);
      const mastered = levelIdx >= LEVEL_DEFINITIONS.length - 1;
      setScreen(mastered ? 'mastered' : 'levelComplete');
    }, 220);
  }, [clearTimers, levelIdx, lvl.targetTickets, plates, screen]);

  const pushTrail = (x: number, y: number) => {
    trailId.current += 1;
    const id = trailId.current;
    setTrails((list) => [...list.slice(-5), { id, x, y }]);
    window.setTimeout(() => {
      setTrails((list) => list.filter((p) => p.id !== id));
    }, 320);
  };

  const rectSlot = (
    slot: 'left' | 'mid' | 'right',
  ): DOMRect | undefined => {
    if (slot === 'left') return grill.current?.getBoundingClientRect();
    if (slot === 'mid') return greens.current?.getBoundingClientRect();
    return synth.current?.getBoundingClientRect();
  };

  const onDown = (e: React.PointerEvent) => {
    if (screen !== 'shift') return;

    if (prep === 'routing' && ticket.current) {
      const r = ticket.current.getBoundingClientRect();
      if (inside(e.clientX, e.clientY, r)) {
        drag.current = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, kind: 'routing' };
        pushTrail(e.clientX, e.clientY);
      }
    }
    if (prep === 'serve' && plate.current) {
      const r = plate.current.getBoundingClientRect();
      if (inside(e.clientX, e.clientY, r)) {
        drag.current = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, kind: 'serve' };
        pushTrail(e.clientX, e.clientY);
      }
    }
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    pushTrail(e.clientX, e.clientY);
  };

  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    drag.current = null;

    if (dist(d.x0, d.y0, e.clientX, e.clientY) < 24) return;

    if (d.kind === 'routing') {
      const need = slotForRecipe(recipe);
      let landed: typeof need | null = null;
      for (const slot of ['left', 'mid', 'right'] as const) {
        const rg = rectSlot(slot);
        if (rg && inside(e.clientX, e.clientY, rg)) {
          landed = slot;
          break;
        }
      }

      const poolSlots: Record<'left' | 'mid' | 'right', RecipeId> = {
        left: 'grill',
        mid: 'greens',
        right: 'synth',
      };

      const recipeAtLanding = landed ? poolSlots[landed] : null;
      if (!recipeAtLanding || !lvl.recipePool.includes(recipeAtLanding)) {
        setCombo(0);
        setErrors((n) => n + 1);
        newOrder();
        return;
      }

      if (landed === need) {
        setCombo((c) => Math.min(99, (c <= 0 ? 1 : c + 1)));
        setPrep('cooking');
        if (cookT.current) clearTimeout(cookT.current);
        cookT.current = setTimeout(() => setPrep('serve'), lvl.cookMs);
      } else {
        setCombo(0);
        setErrors((n) => n + 1);
        newOrder();
      }
    }

    if (d.kind === 'serve') {
      const srv = serve.current?.getBoundingClientRect();
      if (srv && inside(e.clientX, e.clientY, srv)) {
        const bump = combo > 5 ? combo - 5 : combo;
        const add = Math.max(1, 1 + Math.floor(bump / 7));
        setPlates((n) => n + add);
        setPulse((x) => x + 1);
        newOrder();
      } else {
        setCombo(0);
      }
    }
  };

  const clock = useMemo(() => {
    const s = Math.max(0, Math.ceil(timeLeftMs / 1000));
    const m = `${Math.floor(s / 60)}`.padStart(2, '0');
    const sec = `${s % 60}`.padStart(2, '0');
    return `${m}:${sec}`;
  }, [timeLeftMs]);

  const disabledSynth = !lvl.recipePool.includes('synth');

  return (
    <div
      ref={board}
      className="
        cyber-panel mx-auto mb-28 flex max-w-lg flex-col overflow-x-hidden
        rounded-[clamp(29px,min(71vw),39px)]"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => {
        drag.current = null;
      }}
      style={{ touchAction: 'none' }}
    >
      {glitch ? <div className="glitch-cover pointer-events-none" aria-hidden /> : null}

      <header className="flex justify-between px-9 pb-11 pt-[clamp(32px,min(71px,71vw),42px)]">
        <div>
          <p className="hud-shift font-display neon-txt-cyan text-[clamp(31px,min(71px,71vw),39px)]">
            SHIFT · {lvl.code}
          </p>
          <p className="mt-4 max-w-[16rem] font-mono text-[12px] leading-relaxed tracking-wide text-violet-200/80">
            {lvl.title}
          </p>
        </div>
        <div className="text-right font-mono uppercase tracking-[0.18em]">
          <span className="timer-chip">{clock}</span>
          <p className="neon-txt-yellow mt-[18px] text-[clamp(43px,min(71px,71vw),56px)]">
            {plates}
            <span className="text-[18px] text-violet-300/92">/{lvl.targetTickets}</span>
          </p>
          <p className="mt-[8px] text-[11px] text-fuchsia-200/88">Δ combo ×{combo}</p>
          <p className="mt-2 text-[11px] text-rose-200/73">⚠ glitch {errors}</p>
        </div>
      </header>

      {/* Expedite */}
      <section className="px-11">
        <p className="mb-8 font-display uppercase tracking-[0.36em] text-fuchsia-200/93">
          EXPEDITE
        </p>
        <div
          ref={serve}
          className={`serve-rail neon-card ${prep === 'serve' ? 'serve-rail--hot' : ''}`}
        >
          Slide finished plates here — north rail
        </div>
      </section>

      {/* Stations */}
      <section className="mt-6 grid grid-cols-3 gap-4 px-4 md:gap-5 md:px-8">
        {/* Grill */}
        <div ref={grill} className="station-pod">
          <div
            className={`neon-station ${
              prep === 'routing' && recipe === 'grill' ? 'neon-station--expect' : ''
            } ${prep === 'cooking' && recipe === 'grill' ? 'neon-station--cook' : ''}`}
          >
            <span className="text-4xl">{ORDER_COPY.grill.emoji}</span>
            <p className="mt-3 font-display text-[11px] uppercase tracking-[0.19em]">
              {ORDER_COPY.grill.label}
            </p>
            <span className="station-sub">WEST GRILL</span>
          </div>
        </div>
        {/* Greens */}
        <div ref={greens} className="station-pod">
          <div
            className={`neon-station ${
              prep === 'routing' && recipe === 'greens' ? 'neon-station--expect' : ''
            } ${prep === 'cooking' && recipe === 'greens' ? 'neon-station--cook' : ''}`}
          >
            <span className="text-4xl">{ORDER_COPY.greens.emoji}</span>
            <p className="mt-3 font-display text-[11px] uppercase tracking-[0.19em]">
              {ORDER_COPY.greens.label}
            </p>
            <span className="station-sub">VERT LAB</span>
          </div>
        </div>
        {/* Synth */}
        <div ref={synth} className={`station-pod ${disabledSynth ? 'opacity-40 saturate-50' : ''}`}>
          <div
            className={`neon-station ${
              prep === 'routing' && recipe === 'synth' ? 'neon-station--expect' : ''
            } ${prep === 'cooking' && recipe === 'synth' ? 'neon-station--cook' : ''}`}
          >
            <span className="text-4xl">{ORDER_COPY.synth.emoji}</span>
            <p className="mt-3 font-display text-[11px] uppercase tracking-[0.19em]">
              {disabledSynth ? 'LOCKED' : ORDER_COPY.synth.label}
            </p>
            <span className="station-sub">ION MIXER</span>
          </div>
        </div>
      </section>

      {/* Plate */}
      {prep === 'serve' ? (
        <div ref={plate} className="relative z-10 px-8 py-10">
          <div className="plate-stack neon-card mx-auto max-w-sm cursor-grab px-8 py-16 text-center shadow-[0_0_56px_-8px_rgb(59,239,239)] transition">
            <p className="font-display neon-txt-yellow text-[17px] tracking-[0.31em]">PLATE READY</p>
            <p className="mt-6 text-[55px]" aria-hidden>
              {ORDER_COPY[recipe].emoji}
            </p>
            <p className="neon-muted mx-auto mt-11 max-w-xs text-sm leading-snug">
              Flick swipe · release over EXPEDITE
            </p>
          </div>
        </div>
      ) : null}

      {/* Ticket rail */}
      <section className="mt-auto px-11 pb-[max(env(safe-area-inset-bottom),32px)]">
        <p className="mb-7 font-display uppercase tracking-[0.36em] text-cyan-200/86">
          DINER QUEUE
        </p>
        <div ref={ticket} key={pulse} className="ticket-deck neon-card px-11 py-16">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-violet-300/90">
                Active ticket
              </p>
              <div className="ticket-chip mt-8 inline-flex items-center gap-6 px-6 py-5 md:gap-8 md:px-8 md:py-6">
                <span className="text-5xl">{ORDER_COPY[recipe].emoji}</span>
                <div className="text-left">
                  <p className="font-display text-lg tracking-[0.14em]">{ORDER_COPY[recipe].label}</p>
                  <p className="neon-muted mt-2 text-[11px]">Swipe from this deck into the lit station</p>
                </div>
              </div>
            </div>
            <ul className="neon-muted max-w-xs list-disc pl-6 text-[13px] leading-relaxed">
              <li>Pointer down on the ticket, release inside the matching neon pod.</li>
              <li>Wait for the cooker pulse, then drag the plate stack to EXPEDITE.</li>
              <li>Combos accelerate plating multipliers — do not break the chain.</li>
            </ul>
          </div>
        </div>
      </section>

      {trails.map((t) => (
        <span
          key={t.id}
          className="swipe-ember pointer-events-none fixed z-30 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: t.x, top: t.y }}
          aria-hidden
        />
      ))}

      {/* Overlays */}
      {screen === 'welcome' ? (
        <div className="cyber-modal">
          <div className="cyber-modal__card">
            <h2 className="font-display neon-txt-magenta text-3xl tracking-[0.22em]">NEON LINE DINER</h2>
            <p className="neon-muted mt-8 text-sm leading-relaxed">
              You are the line cook inside a stacked arcology kitchen. Swipe tickets to matching
              stations, finish the plate, and punch orders through the EXPEDITE rail before the shift
              timer bleeds out.
            </p>
            <button type="button" className="cyber-btn-primary mt-11" onClick={() => kickShift(levelIdx)}>
              ENTER KITCHEN
            </button>
          </div>
        </div>
      ) : null}

      {screen === 'briefing' ? (
        <div className="cyber-modal">
          <div className="cyber-modal__card">
            <h3 className="font-display neon-txt-cyan text-2xl">{lvl.title}</h3>
            <p className="neon-muted mt-7 whitespace-pre-line text-sm leading-relaxed">{lvl.teaser}</p>
            <p className="neon-muted mt-9 text-xs uppercase tracking-[0.3em]">Calibrating shift…</p>
          </div>
        </div>
      ) : null}

      {screen === 'levelComplete' ? (
        <div className="cyber-modal">
          <div className="cyber-modal__card">
            <h3 className="font-display neon-txt-yellow text-2xl tracking-[0.28em]">SHIFT CLEARED</h3>
            <p className="neon-muted mt-7 text-sm">
              Next service loads harder recipes and a fiercer clock. Your save slot updated.
            </p>
            <button
              type="button"
              className="cyber-btn-primary mt-11"
              onClick={() => kickShift(clampLevelIndex(levelIdx + 1))}
            >
              NEXT SHIFT
            </button>
          </div>
        </div>
      ) : null}

      {screen === 'shiftFailed' ? (
        <div className="cyber-modal">
          <div className="cyber-modal__card">
            <h3 className="font-display text-2xl text-rose-200">MELTDOWN</h3>
            <p className="neon-muted mt-7 text-sm">Timer hit zero before plates cleared. Retry the run.</p>
            <button type="button" className="cyber-btn-outline mt-11" onClick={() => kickShift(levelIdx)}>
              REWIND SHIFT
            </button>
          </div>
        </div>
      ) : null}

      {screen === 'mastered' ? (
        <div className="cyber-modal">
          <div className="cyber-modal__card">
            <h3 className="font-display neon-txt-cyan text-2xl">CHAIN MASTER</h3>
            <p className="neon-muted mt-7 text-sm">
              You cleared every published shift file. Chill the neon — until the next patch drops.
            </p>
            <button
              type="button"
              className="cyber-btn-outline mt-11"
              onClick={() => {
                try {
                  localStorage.setItem(STORAGE_KEY, '0');
                } catch {
                  /* empty */
                }
                kickShift(0);
              }}
            >
              ARCADE RESET
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
