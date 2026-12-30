/** Picture of a person, or the first letter of the name. `size` is in pixels. */
export default function Avatar({ name, image, size, className = '' }: { name: string; image?: string; size: number; className?: string }) {
  if (image) {
    return <img src={image} alt="" width={size} height={size} draggable={false} className={`rounded-full object-cover flex-shrink-0 ${className}`} style={{ width: size, height: size }} />
  }
  return (
    <span aria-hidden="true" className={`rounded-full flex items-center justify-center flex-shrink-0 font-bold bg-[#C9B8FF] text-[#130F54] ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {(name[0] ?? '?').toUpperCase()}
    </span>
  )
}
