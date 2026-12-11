import Link, { LinkProps } from 'next/link';
import {
  animateIconsArea,
  ButtonIcon,
  buttonVariants,
  type ButtonIconsProps,
} from './button';
import { VariantProps } from 'class-variance-authority';
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/20/solid';

export interface LinkButtonProps
  extends VariantProps<typeof buttonVariants>, ButtonIconsProps, LinkProps {
  className?: string;
  children: React.ReactNode;
  isExternalLink?: boolean;
  withExternalLinkIcon?: boolean;
}

export function LinkButton({
  children,
  className,
  iconLeft,
  iconRight,
  size,
  variant,
  isExternalLink = false,
  withExternalLinkIcon = false,
  ...rest
}: LinkButtonProps) {
  if (isExternalLink) {
    return (
      <Link
        className={buttonVariants({ className, size, variant })}
        target="_blank"
        rel="noopener noreferrer"
        {...animateIconsArea}
        {...rest}
      >
        <div className="flex items-center">
          {iconLeft && <ButtonIcon icon={iconLeft} side="left" size={size} />}
          {children}
          {iconRight && (
            <ButtonIcon icon={iconRight} side="right" size={size} />
          )}

          {withExternalLinkIcon && (
            <ArrowTopRightOnSquareIcon
              className="-mr-0.5 ml-1 size-5 opacity-40"
              aria-hidden="true"
            />
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      className={buttonVariants({ className, size, variant })}
      {...animateIconsArea}
      {...rest}
    >
      {iconLeft && <ButtonIcon icon={iconLeft} side="left" size={size} />}
      {children}
      {iconRight && <ButtonIcon icon={iconRight} side="right" size={size} />}
    </Link>
  );
}

export default LinkButton;
