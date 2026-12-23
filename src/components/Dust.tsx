/** Bụi vàng bay bằng CSS cho các khu vực bên dưới hero. */
export default function Dust({ count = 22 }: { count?: number }) {
  return (
    <div className="dust" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${(i * 41) % 100}%`, top: `${(i * 67) % 100}%`, animationDelay: `${-(i * 0.9)}s`, animationDuration: `${7 + (i % 6)}s` }} />
      ))}
    </div>
  )
}
