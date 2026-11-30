import { useEffect, useMemo, useRef, useState } from "react"
import { draw, frame, rigFor } from "@/lib/exerciseFigure"
import { cn } from "@/lib/utils"

const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)

// Tempo "3-1-1-0" -> lower 3 s, pause 1 s, lift 1 s, pause 0 s.
function phasesFor(move, say = ["Lower", "Lift"]) {
  const [down, p1, up, p2] = move.tempo.split("-").map((v) => Number(v) || 0)
  return [
    { label: say[0], dur: down, from: 0, to: 1 },
    { label: "Pause", dur: p1, from: 1, to: 1 },
    { label: say[1], dur: up, from: 1, to: 0 },
    { label: "Pause", dur: p2, from: 0, to: 0 },
  ].filter((p) => p.dur > 0)
}

function sample(phases, ms) {
  const total = phases.reduce((s, p) => s + p.dur, 0) * 1000
  let t = ms % total,
    i = 0
  while (i < phases.length - 1 && t >= phases[i].dur * 1000) {
    t -= phases[i].dur * 1000
    i++
  }
  const p = phases[i]
  return { i, pos: p.from + (p.to - p.from) * ease(Math.min(1, t / (p.dur * 1000))), rep: Math.floor(ms / total) }
}

// The gym demo's coach, cycling through a few lifts. Visitors can pick one;
// until they do, it moves on to the next lift every two reps.
export default function CoachFigure({ moves, className }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(false)
  const [phase, setPhase] = useState(null)
  const stage = useRef(null)
  const box = useRef(null)
  const move = moves[index]
  const rig = rigFor(move)
  const phases = useMemo(() => phasesFor(move, rig.say), [move, rig])
  const viewBox = useMemo(() => frame(rig, 1.15), [rig])

  useEffect(() => {
    const g = stage.current
    if (reducedMotion) {
      g.innerHTML = draw(rig, rig.thumb ?? 1)
      return
    }
    let raf = 0,
      visible = true,
      last = performance.now(),
      clock = 0,
      lastPhase = -1
    const tick = (now) => {
      clock += now - last
      last = now
      const s = sample(phases, clock)
      g.innerHTML = draw(rig, s.pos)
      if (s.i !== lastPhase) {
        lastPhase = s.i
        setPhase(phases[s.i])
      }
      if (!picked && s.rep >= 2) {
        setIndex((n) => (n + 1) % moves.length)
        return
      }
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    // Pause while scrolled out of view.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(box.current)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [rig, phases, picked, moves.length])

  return (
    <div
      ref={box}
      className={cn(
        "relative overflow-hidden rounded-3xl bg-[#0e1630] p-4 text-white shadow-2xl shadow-plum/25 sm:p-5",
        className
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(255,255,255,0.09),transparent_65%)]"
      />
      <div className="relative flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.16em] text-white/60 uppercase">Live from the demo</p>
        {phase && (
          <p className="font-mono text-xs text-[#f5c518] tabular-nums" aria-hidden>
            {phase.label} · {phase.dur} s
          </p>
        )}
      </div>
      <svg viewBox={viewBox} role="img" aria-label={`Animated coach doing a ${move.name.toLowerCase()}`} className="relative mx-auto aspect-[1.15] w-full max-w-md">
        <g ref={stage} className="fig" />
      </svg>
      <div className="relative flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a lift">
        {moves.map((m, i) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setPicked(true)
              setIndex(i)
            }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              i === index
                ? "border-[#f5c518] bg-[#f5c518] text-[#0e1630]"
                : "border-white/20 text-white/80 hover:border-white/50 hover:text-white"
            )}
          >
            {m.name}
          </button>
        ))}
      </div>
    </div>
  )
}
