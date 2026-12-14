/*
  AnswerOverlay — the model answer drawn on top of the card image after Submit.
  Shapes come from decks.json (card.drawing.answer), in the image's own pixels:
    circles: [{ cx, cy, rx, ry }]   arrows: [{ from: [x, y], to: [x, y] }]
  Dark green lines with a white halo so they read on both the white and the peach parts of the picture.
*/
const HEAD = 12 // arrowhead length, image px

export default function AnswerOverlay({ answer, imageSize }) {
  const [w, h] = imageSize
  const shapes = (
    <>
      {answer.circles.map((c, i) => (
        <ellipse key={`c${i}`} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} />
      ))}
      {answer.arrows.map(({ from, to }, i) => (
        <path key={`a${i}`} d={arrowPath(from, to)} />
      ))}
    </>
  )

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full animate-[fade-in_var(--duration-base)_var(--ease-out-soft)]"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="var(--color-bg)" strokeWidth="9">{shapes}</g>
      <g stroke="var(--color-primary)" strokeWidth="4">{shapes}</g>
    </svg>
  )
}

/* A straight line with a two-sided arrowhead at `to`. */
function arrowPath([x1, y1], [x2, y2]) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const wing = (side) => {
    const a = angle + Math.PI + side * (Math.PI / 6)
    return `${x2 + HEAD * Math.cos(a)} ${y2 + HEAD * Math.sin(a)}`
  }
  return `M${x1} ${y1} L${x2} ${y2} M${wing(1)} L${x2} ${y2} L${wing(-1)}`
}
