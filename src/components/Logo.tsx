export function Logo({
  src = "",
  variant = "full",
  className = "",
}: {
  src?: string;
  variant?: "full" | "mark";
  className?: string;
}) {
  const fallback = variant === "mark" ? "/logo-mark.svg" : "/logo.svg";
  return (
    <img
      src={src || fallback}
      alt="Щётка — выездная химчистка мебели"
      className={`object-contain select-none ${className}`}
      draggable={false}
    />
  );
}
