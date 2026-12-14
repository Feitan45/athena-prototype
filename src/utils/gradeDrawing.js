/*
  gradeDrawing — checks a drawing with plain geometry (no AI, no libraries).

  Everything is in the card image's own pixels (card.drawing.imageSize, e.g. 399 × 445),
  so the rules in decks.json can be read straight off the picture.

  A drawing is correct when, for every target group (e.g. "the 3 Na+"):
    1. Circled — each ion is inside a loop: a single stroke that winds around it.
       - A stroke whose ends come back close together (a circle at least ~80% drawn) is treated
         as closed, so a messy, not-quite-shut circle counts.
       - Otherwise the stroke must wind at least 3/4 of a turn around the ion, which allows
         a circle with its arrow tail drawn in the same stroke.
       One big circle or one per ion both work.
    2. Arrow — some stroke STARTS near the group (or on its circle) and ENDS in the group's
       target zone ("out" = above the membrane, "in" = below it). Arrowheads are optional.
       (Start → end matters: otherwise the K+ arrow, which ends next to the Na+, would also
       pass as a backwards Na+ arrow.)

  Returns { correct, groups: [{ label, circled, arrow }] } so it's easy to debug.
*/

const MIN_TURN = Math.PI * 1.5 // 270°: how far a stroke must wind around an ion to count as circling it
const NEAR_GROUP = 60 // px: an arrow must start this close to one of the group's ions…
const NEAR_LOOP = 18 // px: …or this close to the stroke that circles them

export function gradeDrawing(strokes, drawing) {
  const { targets, zones } = drawing
  const groups = targets.map((group) => {
    const loops = group.points.map((p) => strokes.filter((s) => circles(s, p)))
    const circled = loops.every((l) => l.length > 0)
    const circleStrokes = new Set(loops.flat())
    const inZone = (pt) => (group.direction === 'out' ? pt.y < zones.outsideBelow : pt.y > zones.insideAbove)
    const nearGroup = (pt) =>
      group.points.some((p) => dist(pt, p) <= NEAR_GROUP) ||
      [...circleStrokes].some((s) => s.some((q) => dist(pt, q) <= NEAR_LOOP))

    const arrow = strokes.some((s) => {
      if (s.length < 2) return false
      const end = s[s.length - 1]
      if (!inZone(end)) return false
      // Its own stroke from the group outward, or the circle's own tail.
      return nearGroup(s[0]) || circleStrokes.has(s)
    })

    return { label: group.label, circled, arrow }
  })

  return { correct: groups.every((g) => g.circled && g.arrow), groups }
}

const CLOSE_GAP = 0.6 // ends this close (relative to the stroke's size) = a closed loop, i.e. a circle ≥ ~80% drawn

/* Does this stroke circle point p? */
function circles(stroke, p) {
  if (stroke.length < 3) return false
  const xs = stroke.map((q) => q.x)
  const ys = stroke.map((q) => q.y)
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  const nearlyClosed = dist(stroke[0], stroke[stroke.length - 1]) <= CLOSE_GAP * size
  // Closed: add the missing bit back, then the ion is inside if the loop goes once round it.
  if (nearlyClosed) return windingAngle([...stroke, stroke[0]], p) > Math.PI
  return windingAngle(stroke, p) >= MIN_TURN
}

/* Total angle (radians) a stroke sweeps around a point. A full circle ≈ 2π; a line going past ≈ 0. */
function windingAngle(stroke, p) {
  let total = 0
  for (let i = 1; i < stroke.length; i++) {
    const a = Math.atan2(stroke[i - 1].y - p.y, stroke[i - 1].x - p.x)
    const b = Math.atan2(stroke[i].y - p.y, stroke[i].x - p.x)
    let d = b - a
    if (d > Math.PI) d -= 2 * Math.PI
    if (d < -Math.PI) d += 2 * Math.PI
    total += d
  }
  return Math.abs(total)
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
