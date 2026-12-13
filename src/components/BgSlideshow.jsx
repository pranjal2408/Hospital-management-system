import { useState, useEffect } from 'react'

/**
 * Crossfades through a set of background images, one at a time,
 * at a fixed interval — no continuous scrolling.
 */
const BgSlideshow = ({ images, interval = 5000, className = 'bg-slideshow' }) => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % images.length)
    }, interval)
    return () => clearInterval(timer)
  }, [images.length, interval])

  return (
    <div className={className}>
      {images.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`bg-slideshow-img${i === index ? ' active' : ''}`}
        />
      ))}
    </div>
  )
}

export default BgSlideshow
