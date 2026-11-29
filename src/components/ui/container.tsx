import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

// One content width and one gutter for the whole site, so left and right edges always line up.
export function Container({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-10", className)} {...rest} />;
}
