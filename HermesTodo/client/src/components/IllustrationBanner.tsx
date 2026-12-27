type World = "camp" | "cavern" | "stairway" | "temple";
export function IllustrationBanner({ world }: { world: World }) {
  return <div className="ink-banner"><img className="ink-banner-art" src={`${import.meta.env.BASE_URL}art/ink-${world}.webp`} alt="" aria-hidden="true" loading="eager" decoding="async" /></div>;
}
