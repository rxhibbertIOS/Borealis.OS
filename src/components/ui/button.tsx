import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#2f6d54] text-white hover:bg-[#24543f]",
        outline: "border border-[#e4eae3] bg-white hover:bg-[#f5f8f3]",
        secondary: "bg-[#edf5ed] text-[#306447] hover:bg-[#e2eee2]",
        ghost: "hover:bg-[#f5f8f3]",
        link: "text-[#306447] underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-9 px-4 py-2 text-sm",
        sm: "min-h-8 rounded-md px-3 text-xs",
        lg: "min-h-10 rounded-md px-6 text-base",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
