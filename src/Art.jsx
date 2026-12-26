// Sample photos from Unsplash (free to use). A real client replaces the files in public/photos.
export default function Art({ id, size }) {
  return <img className="art" src={`${import.meta.env.BASE_URL}photos/${id}.webp`} alt="" width={size} height={size} loading="lazy" />
}
