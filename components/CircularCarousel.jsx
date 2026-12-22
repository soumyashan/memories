'use client'

import { useEffect, useRef, useState } from 'react'
import ReflectiveCard from './ReflectiveCard'
import './CircularCarousel.css'

const wrapDegrees = angle => ((((angle + 180) % 360) + 360) % 360) - 180

export default function CircularCarousel({
  items,
  cardWidth = 220,
  aspectRatio = 0.64,
  speed = 14,
  gap = 25,
  tilt = -5,
  curve = 1,
  perspective = 2500,
  autoplay = 'drift',
  interval = 3,
  direction = 'left',
  momentum = 0.6,
  snap = true,
  pauseOnHover = true,
  focusOnClick = true,
  draggable = true,
  parallax = 0.3,
  fadeColor = '#000000',
  depthFade = 0.55,
  cornerRadius = 12
}) {
  const rootRef = useRef(null)
  const ringRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, lastX: 0, velocity: 0 })
  const angleRef = useRef(0)
  const targetRef = useRef(null)
  const velocityRef = useRef(0)
  const hoveredRef = useRef(false)
  const frameRef = useRef(0)
  const lastRef = useRef(0)
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const [dragging, setDragging] = useState(false)

  const count = items.length
  const responsiveCardWidth = typeof window === 'undefined'
    ? cardWidth
    : window.matchMedia('(max-width: 700px)').matches
      ? 280
      : cardWidth
  const displayCardWidth = responsiveCardWidth
  const cardHeight = displayCardWidth / aspectRatio
  const step = 360 / count
  const radius = Math.max(700, ((displayCardWidth + gap) * count) / (2 * Math.PI))

  useEffect(() => setReady(true), [])

  useEffect(() => {
    const animate = time => {
      const elapsed = time - (lastRef.current || time)
      const dt = Math.min(0.01667, Math.max(0.001, elapsed / 1000))
      lastRef.current = time

      if (!dragRef.current.active && !hoveredRef.current && autoplay === 'drift') {
        const sign = direction === 'right' ? 1 : -1
        const cruise = sign * speed * 1.8
        velocityRef.current += (cruise - velocityRef.current) * (1 - Math.exp(-dt * 8))
        angleRef.current += velocityRef.current * dt
      }

      if (targetRef.current !== null && !dragRef.current.active) {
        const difference = targetRef.current - angleRef.current
        angleRef.current += difference * (1 - Math.exp(-dt * 18 * (0.75 + momentum)))
        if (Math.abs(difference) < 0.03) {
          angleRef.current = targetRef.current
          targetRef.current = null
        }
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translateZ(${-radius}px) rotateX(${tilt}deg) rotateY(${angleRef.current}deg)`
        items.forEach((_, index) => {
          const card = ringRef.current.querySelector(`[data-index="${index}"]`)
          if (!card) return
          const world = wrapDegrees(index * step + angleRef.current)
          const facing = Math.cos(world * Math.PI / 180)
          const fade = Math.max(0, (1 - facing) * depthFade * 0.18)
          card.style.setProperty('--cc-card-fade', fade.toFixed(3))
          card.style.zIndex = String(Math.round(100 + facing * 100))
        })
      }

      const activeIndex = ((Math.round(-angleRef.current / step) % count) + count) % count
      setActive(previous => previous === activeIndex ? previous : activeIndex)
      frameRef.current = requestAnimationFrame(animate)
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [count, step, radius, autoplay, direction, speed, pauseOnHover, momentum, depthFade, tilt, items])

  const onPointerDown = event => {
    event.preventDefault()
    if (!draggable) return
    dragRef.current = { active: true, startX: event.clientX, lastX: event.clientX, velocity: 0 }
    setDragging(true)
    targetRef.current = null
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = event => {
    if (!dragRef.current.active) return
    const delta = event.clientX - dragRef.current.lastX
    dragRef.current.lastX = event.clientX
    dragRef.current.velocity = delta
    angleRef.current += delta * 0.82
  }

  const onPointerUp = event => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setDragging(false)
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    velocityRef.current = dragRef.current.velocity * 0.22
    if (snap) targetRef.current = Math.round(angleRef.current / step) * step
  }

  const selectCard = index => {
    if (!focusOnClick) return
    targetRef.current = -index * step
  }

  return (
    <div
      ref={rootRef}
      className="circular-carousel"
      data-ready={ready ? '' : undefined}
      data-draggable={draggable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onPointerEnter={() => { hoveredRef.current = pauseOnHover }}
      onPointerLeave={() => { hoveredRef.current = false }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      tabIndex={0}
      style={{ '--cc-fade': fadeColor, '--cc-radius': `${cornerRadius}px`, '--cc-perspective': `${perspective}px` }}
    >
      <div className="circular-carousel__stage">
        <div className="circular-carousel__camera">
          <div ref={ringRef} className="circular-carousel__ring">
            {items.map((item, index) => (
              <div
                key={index}
                data-index={index}
                className="circular-carousel__tile"
                style={{
                  width: displayCardWidth,
                  height: cardHeight,
                  transform: `rotateY(${index * step}deg) translateZ(${radius}px)`
                }}
                onClick={() => selectCard(index)}
              >
                <img
                  className="circular-carousel__photo"
                  src={item.src}
                  alt=""
                  draggable="false"
                />
                <ReflectiveCard
                  name=""
                  role=""
                  badge=""
                  status=""
                  idLabel=""
                  idValue=""
                  imageSrc={item.src}
                  webcam={false}
                  width={displayCardWidth}
                  height={cardHeight}
                  radius={cornerRadius}
                  roughness={0}
                  blurStrength={0}
                  tint="#ffffff"
                  metalness={0}
                  brightness={1}
                  grayscale={0}
                  warp={0}
                  tiltStrength={12}
                  enableTilt
                  intro
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="circular-carousel__active" aria-live="polite">
        {active + 1} / {count}
      </div>
    </div>
  )
}
