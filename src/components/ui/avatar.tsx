// The lilac, orange and yellow of the brand, and the green, blue and red of the dark theme. #130F54 reads well on all of them
const COLORS = ['#C9B8FF', '#FFC531', '#5FDBA7', '#FFB170', '#9CC4FF', '#FF9D9D']

/** Picture of a person, or the first letter of the name on a color that depends on the `id`, so it is the same everywhere. `size` is in pixels. */
export default function Avatar({ id, name, image, size, className = '' }: { id: number; name: string; image?: string; size: number; className?: string }) {
  if (image) {
    return <img src={image} alt="" width={size} height={size} draggable={false} className={`rounded-full object-cover flex-shrink-0 ${className}`} style={{ width: size, height: size }} />
  }
  return (
    <span aria-hidden="true" className={`rounded-full flex items-center justify-center flex-shrink-0 font-bold text-[#130F54] ${className}`}
      style={{ background: COLORS[id % COLORS.length], width: size, height: size, fontSize: size * 0.42 }}>
      {(name[0] ?? '?').toUpperCase()}
    </span>
  )
}
