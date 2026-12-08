/**
 * The room the product lives in: a slow, living field of warm light
 * instead of a flat sheet of paper. Pure CSS, no images, no JS loop.
 */
export function Atmosphere() {
  return (
    <div className="rw-atmosphere" aria-hidden>
      <div className="rw-bloom rw-bloom-a" />
      <div className="rw-bloom rw-bloom-b" />
      <div className="rw-bloom rw-bloom-c" />
      <div className="rw-grain" />
      <div className="rw-vignette" />
    </div>
  );
}
