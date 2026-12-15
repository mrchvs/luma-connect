import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

// Circle mark size and text size (px) per variant.
const SIZES: Record<NonNullable<LogoProps["size"]>, { mark: number; text: number }> = {
  sm: { mark: 26, text: 20 },
  md: { mark: 34, text: 26 },
  lg: { mark: 44, text: 34 },
};

export function Logo({ className, size = "md" }: LogoProps) {
  const { mark, text } = SIZES[size];
  return (
    <div className={cn("flex items-center gap-2.5 font-display font-normal tracking-[-0.01em]", className)} style={{ fontSize: text, lineHeight: 1 }}>
      <svg width={mark} height={mark} viewBox="0 0 34 34" aria-hidden="true" className="shrink-0">
        <circle cx="13" cy="17" r="11" fill="hsl(var(--luma-lavender))" />
        <circle cx="21" cy="17" r="11" fill="hsl(var(--luma-coral))" fillOpacity=".92" />
      </svg>
      <span>Luma Circle</span>
    </div>
  );
}
