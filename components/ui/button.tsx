import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** every button has the theme's control shape (a pill in both themes today); ink for the one primary action on a surface, outline or quiet for the rest */
const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-ui font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-1 ease-out select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/88',
        destructive: 'bg-destructive text-destructive-contrast hover:bg-destructive/90',
        outline: 'border border-input bg-card text-foreground hover:border-foreground/40 hover:bg-muted',
        secondary: 'bg-muted text-foreground hover:bg-foreground/[0.08]',
        ghost: 'text-foreground hover:bg-muted',
        floating: 'bg-card/95 text-foreground shadow-md backdrop-blur-sm hover:bg-card',
        link: 'h-auto rounded-sm px-0 font-normal underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground active:scale-100',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-4',
        lg: 'h-12 px-7 text-body',
        icon: 'size-10',
        // compact sizes of the studio and operator surfaces
        xs: 'h-7 gap-1 px-2.5 text-micro tracking-normal [&_svg]:size-3',
        'icon-xs': 'size-6 [&_svg]:size-3',
        'icon-sm': 'size-8 [&_svg]:size-4',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
