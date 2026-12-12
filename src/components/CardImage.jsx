import { useState } from 'react'

/* CardImage — shows a card's picture; quietly hides itself if the file is missing. */
export default function CardImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return (
    <div className="flex w-full justify-center">
      <img
        src={`${import.meta.env.BASE_URL}${src}`}
        alt={alt ?? ''}
        onError={() => setFailed(true)}
        className="max-h-48 w-auto max-w-full rounded-image object-contain"
      />
    </div>
  )
}
