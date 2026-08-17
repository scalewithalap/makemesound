import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  theme?: "auto" | "light" | "dark";
  width?: number;
  height?: number;
  priority?: boolean;
  alt?: string;
}

export function Logo({
  className,
  theme = "auto",
  width = 200,
  height = 100,
  priority = false,
  alt = process.env.NEXT_PUBLIC_APP_NAME || "MakeMeSound",
  ...props
}: LogoProps) {
  if (theme === "light") {
    return (
      <div className={cn("relative inline-flex items-center shrink-0", className)} {...props}>
        <Image
          src="/logo-dark.webp"
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          className="h-full w-auto object-contain"
        />
      </div>
    );
  }

  if (theme === "dark") {
    return (
      <div className={cn("relative inline-flex items-center shrink-0", className)} {...props}>
        <Image
          src="/logo-light.webp"
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          className="h-full w-auto object-contain"
        />
      </div>
    );
  }

  // "auto" mode: Uses logo-dark.webp in light theme and logo-light.webp in dark mode
  return (
    <div className={cn("relative inline-flex items-center shrink-0", className)} {...props}>
      <Image
        src="/logo-dark.webp"
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className="block dark:hidden h-full w-auto object-contain"
      />
      <Image
        src="/logo-light.webp"
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className="hidden dark:block h-full w-auto object-contain"
      />
    </div>
  );
}

export default Logo;
