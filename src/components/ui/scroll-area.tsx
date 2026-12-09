import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

/** A small local shadcn-style primitive for contained application scrolling. */
const ScrollArea = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("borealis-scroll shadcn-scroll-area", className)} {...props} />
  ),
);

ScrollArea.displayName = "ScrollArea";

export { ScrollArea };
