/** A still of the Tirana model from another camera (scripts/city/scene.py --stills). Decorative: the text beside it says what matters. */
export const Scene = ({ name, className }: { name: 'map' | 'aed' | 'wide'; className?: string }) => (
  <img
    src={`/scenes/${name}-1280.webp`}
    srcSet={`/scenes/${name}-1280.webp 1280w, /scenes/${name}-2560.webp 2560w`}
    sizes="100vw"
    width={2560} height={1600} loading="lazy" decoding="async" alt=""
    className={className}
  />
);
