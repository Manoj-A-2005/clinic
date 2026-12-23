/**
 * Doctor portrait. Shows the uploaded photo when one is set; otherwise a neutral
 * initials tile. We never fall back to a stock photo of a person, because that
 * would present someone else's face as the clinic's doctor.
 */
export function DoctorPhoto({
  src,
  name,
  alt,
  className,
}: {
  src: string;
  name: string;
  alt: string;
  className: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
  }

  const initials = name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div
      role="img"
      aria-label={alt}
      className={`${className} flex items-center justify-center bg-brand-100 text-brand-700 font-bold text-2xl`}
    >
      {initials || "Dr"}
    </div>
  );
}
