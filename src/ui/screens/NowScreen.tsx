import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { content } from '../../content'
import { BOARD_H, BOARD_W, layoutBoard } from '../../scene/boardDesign'
import { runtime } from '../../scene/runtime'
import { useScreenFocus } from './useScreenFocus'

export function NowScreen() {
  const root = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  useScreenFocus(root, last)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      root.current?.style.setProperty('--board-lit', runtime.env.boardLit.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  const prims = useMemo(() => {
    const c = document.createElement('canvas').getContext('2d')
    return layoutBoard((font, text) => { if (!c) return text.length * 8; c.font = font; return c.measureText(text).width })
  }, [])
  const { heading } = content.now
  return (
    <div className="scr scr-now" ref={root} style={{ '--board-lit': 1 } as CSSProperties}>
      <div className="now-board" data-screen-item="board" tabIndex={0} role="region" aria-label={heading.trim() || content.sections.now.label}>
        <svg className="now-art" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} width={BOARD_W} height={BOARD_H} aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
          {prims.map((p, i) => {
            if (p.k === 'rect') {
              const rot = p.rot ? `rotate(${p.rot} ${p.x + p.w / 2} ${p.y + p.h / 2})` : undefined
              return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.lw} transform={rot} />
            }
            if (p.k === 'path') return <path key={i} d={p.d} transform={`translate(${p.x} ${p.y}) scale(${p.s})`} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.lw} />
            return null
          })}
        </svg>
        {prims.map((p, i) => {
          if (p.k !== 'text') return null
          const center = p.align === 'center'
          const style: CSSProperties = {
            left: p.x, top: p.y, font: `${p.weight} ${p.size}px ${p.font}`, color: p.color,
            transform: `translate(${center ? '-50%' : '0'}, -50%)${p.rot ? ` rotate(${p.rot}deg)` : ''}`,
            transformOrigin: center ? '50% 50%' : '0 50%',
          }
          return <span key={i} className="now-text" style={style}>{p.text}</span>
        })}
      </div>
    </div>
  )
}
