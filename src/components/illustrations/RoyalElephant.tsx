import { ArtImage } from "@/components/ui/ArtImage";

/**
 * The decorated royal elephant artwork.
 * walking  — mid-stride, front foot lifted: where the elephant walks into the scene
 * standing — all four feet planted: a calm accent
 */
export function RoyalElephant({
  pose = "walking",
  className,
  imgClassName,
  sizes = "(min-width: 768px) 480px, 60vw",
  priority = false,
}: {
  pose?: "walking" | "standing";
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <ArtImage
      name={pose === "walking" ? "elephantWalking" : "elephantStanding"}
      className={className}
      imgClassName={imgClassName}
      sizes={sizes}
      priority={priority}
    />
  );
}
