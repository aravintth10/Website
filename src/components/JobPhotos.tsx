import type { Photo } from '../data'

export default function JobPhotos({ photos, note }: { photos?: Photo[]; note?: string }) {
  if (!photos) return null
  return (
    <>
      <div className={'job-photos' + (photos.length === 1 ? ' solo' : '')}>
        {photos.map(p => (
          <figure key={p.src}><img src={p.src} alt={p.cap} /><figcaption className="mono">{p.cap}</figcaption></figure>
        ))}
      </div>
      {note && <p className="job-note">{note}</p>}
    </>
  )
}
