import { ArrowTopRightOnSquareIcon } from '@heroicons/react/20/solid';
import { cva, type VariantProps } from 'class-variance-authority';
import { ANIMATE_ICONS_ATTRIBUTE, type IconSize } from '../icon/icon';
import { AnimatedIcon, type AnimatedHeroIcon } from '../icon/animated-icon';
import { cn } from '../utils/cn';

/** Hovering or focusing a button plays the `iconLeft` / `iconRight` inside it. */
export const animateIconsArea = { [ANIMATE_ICONS_ATTRIBUTE]: '' };

type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

const ICON_SIZE: Record<ButtonSize, IconSize> = {
  lg: 'sm',
  md: 'sm',
  sm: 'sm',
  xl: 'sm',
  xxl: 'lg',
};

export interface ButtonIconsProps {
  /**
   * An icon from `@heroicons-animated/react`, before the label. It plays when
   * the button is hovered or focused. Import it by its own path:
   * `import { ArrowLeftIcon } from '@heroicons-animated/react/arrow-left'`.
   */
  iconLeft?: AnimatedHeroIcon;
  /** Same as `iconLeft`, after the label: `ArrowRightIcon` for a CTA. */
  iconRight?: AnimatedHeroIcon;
}

/** One `iconLeft` / `iconRight`, sized for the button and spaced from the label. */
export function ButtonIcon({
  icon,
  side,
  size,
}: {
  icon: AnimatedHeroIcon;
  side: 'left' | 'right';
  size?: ButtonSize | null;
}) {
  return (
    <AnimatedIcon
      icon={icon}
      size={ICON_SIZE[size ?? 'md']}
      tone="inherit"
      className={cn(
        // The outline icons draw at 1.5; buttons draw their icons at 2.
        '[&_svg]:stroke-2',
        side === 'left' ? '-ml-0.5 mr-2' : '-mr-0.5 ml-2',
      )}
    />
  );
}

export const buttonVariants = cva(
  [
    'inline-flex',
    'items-center',
    'focus-visible:outline',
    'focus-visible:outline-2',
    'focus-visible:outline-offset-2',
    'font-semibold',
    '[&_[data-slot=icon]]:stroke-2',
    'transition-[color,background-color,box-shadow,opacity,scale]',
    'duration-150',
    'ease-out',
    'hover:cursor-pointer',
    'not-disabled:active:scale-[0.96]',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
  ],
  {
    defaultVariants: {
      size: 'md',
      variant: 'primary',
    },
    variants: {
      disabled: {
        true: ['cursor-not-allowed!', 'opacity-50!', 'active:scale-100!'],
      },
      size: {
        sm: ['rounded', 'px-2', 'py-1', 'text-sm'],
        md: ['rounded-md', 'px-2.5', 'py-1.5', 'text-sm'],
        lg: ['rounded-md', 'px-3', 'py-2', 'text-sm'],
        xl: ['rounded-md', 'px-3.5', 'py-2.5', 'text-sm'],
        xxl: ['rounded-md', 'px-8', 'py-3', 'text-2xl'],
      },
      variant: {
        ghost: [
          'text-gray-900',
          'dark:text-white',
          'hover:bg-gray-50',
          'dark:hover:bg-white/20',
        ],
        outline: [
          'shadow-xs',
          'bg-white',
          'text-gray-900',
          'ring-1',
          'ring-inset',
          'ring-gray-300',
          'dark:text-white',
          'dark:ring-0',
          'hover:bg-gray-50',
          'dark:bg-white/10',
          'dark:hover:bg-white/20',
        ],
        // Fills follow --primary / --accent in light mode. In dark mode those
        // tokens are lifted for text on near-black (a white label on them
        // drops under 4.5:1), so the fill steps back to the 700 shade.
        primary: [
          'shadow-xs',
          'bg-primary',
          'text-white',
          'hover:bg-primary/90',
          'focus-visible:outline-primary',
          'dark:bg-blue-700',
          'dark:hover:bg-blue-800',
        ],
        accent: [
          'shadow-xs',
          'bg-accent',
          'text-white',
          'hover:bg-accent/90',
          'focus-visible:outline-accent',
          'dark:bg-purple-700',
          'dark:hover:bg-purple-800',
        ],
        secondary: [
          'shadow-xs',
          'bg-primary/10',
          'text-primary',
          'hover:bg-primary/15',
        ],
        success: [
          'shadow-xs',
          'bg-green-600',
          'text-white',
          'pointer-events-none',
          'dark:bg-green-700',
          'dark:text-white',
        ],
        spotify: [
          'shadow-xs',
          'bg-[#1db954]',
          'text-white',
          'hover:bg-[#1ed760]',
          'border-0',
        ],
        apple: [
          'shadow-xs',
          'bg-[#B150E2]',
          'text-white',
          'hover:bg-[#a13ed1]',
          'border-0',
        ],
        youtube: [
          'shadow-xs',
          'bg-[#FF0000]',
          'text-white',
          'hover:bg-[#e60000]',
          'border-0',
        ],
      },
    },
  },
);

export interface ButtonProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof buttonVariants>,
    ButtonIconsProps {
  rel?: string;
  href?: string;
  target?: string;
  as?: React.ElementType;
  isExternalLink?: boolean;
  children: React.ReactNode;
  withExternalLinkIcon?: boolean;
  autoComplete?: string;
}

export const Button: React.FC<ButtonProps> = ({
  as: Element = 'button',
  children,
  className,
  iconLeft,
  iconRight,
  isExternalLink = false,
  size,
  variant,
  withExternalLinkIcon = true,
  ...rest
}) => {
  if (isExternalLink) {
    return (
      <Element
        className={buttonVariants({ className, size, variant })}
        target="_blank"
        rel="noopener noreferrer"
        {...animateIconsArea}
        {...rest}
      >
        {iconLeft && <ButtonIcon icon={iconLeft} side="left" size={size} />}
        {children}
        {iconRight && <ButtonIcon icon={iconRight} side="right" size={size} />}

        {withExternalLinkIcon && (
          <ArrowTopRightOnSquareIcon
            className="-mr-0.5 ml-1 size-5 opacity-40"
            aria-hidden="true"
          />
        )}
      </Element>
    );
  }

  return (
    <Element
      className={buttonVariants({ className, size, variant })}
      // Firefox restores a button's disabled state on reload, and hydration
      // leaves it there: a wizard's Next button stays greyed out for good.
      // autocomplete="off" opts the button out of that restore.
      autoComplete={Element === 'button' ? 'off' : undefined}
      {...animateIconsArea}
      {...rest}
    >
      {iconLeft && <ButtonIcon icon={iconLeft} side="left" size={size} />}
      {children}
      {iconRight && <ButtonIcon icon={iconRight} side="right" size={size} />}
    </Element>
  );
};

export default Button;
