'use client';

import {
  useEffect,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from 'react';
import { cn } from '../utils/cn';
import { usePrefersReducedMotion } from '../utils/use-prefers-reduced-motion';
import {
  ANIMATE_ICONS_ATTRIBUTE,
  DEFAULT_TONE_BY_NAME,
  iconVariants,
  type IconSize,
  type IconTone,
} from './icon';

/** The imperative handle every heroicons-animated icon exposes. */
export interface AnimatedIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

/**
 * Any icon from `@heroicons-animated/react`. Import it by its own path so a
 * page only ships the icons it uses:
 * `import { UsersIcon } from '@heroicons-animated/react/users'`.
 */
export type AnimatedHeroIcon = ForwardRefExoticComponent<
  HTMLAttributes<HTMLDivElement> & {
    size?: number;
  } & RefAttributes<AnimatedIconHandle>
>;

const PIXELS: Record<IconSize, number> = {
  lg: 24,
  md: 20,
  sm: 16,
  xl: 32,
  xs: 14,
};

export interface AnimatedIconProps {
  className?: string;
  /** An icon from `@heroicons-animated/react`, e.g. `UsersIcon`. */
  icon: AnimatedHeroIcon;
  /** Accessible name, only for an icon with no text beside it. */
  label?: string;
  size?: IconSize;
  tone?: IconTone;
  /**
   * What plays the animation. `area` (default): the closest `Card`,
   * `Surface` or `[data-animate-icons]` element, or the icon itself when it
   * sits in none. `self`: only hovering the icon.
   */
  trigger?: 'area' | 'self';
}

/**
 * A Heroicons icon that animates on hover, with the `Icon` sizes and tones.
 * Use it for the one heading icon of a card; keep list icons static (`Icon`).
 * It plays only for a hover-capable pointer or keyboard focus, never under
 * `prefers-reduced-motion`, and stops when the pointer or focus leaves.
 *
 * The icon renders a `<div>`, so never put it in a `<p>`, which a `Text`
 * without `as` renders: the browser closes the paragraph before the icon and
 * hydration fails. Use `as="div"`, `as="span"` or a heading.
 */
export function AnimatedIcon({
  className,
  icon: Svg,
  label,
  size = 'md',
  tone,
  trigger = 'area',
}: AnimatedIconProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const handleRef = useRef<AnimatedIconHandle>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || reduceMotion) return;
    const area =
      (trigger === 'area' &&
        wrapper.closest<HTMLElement>(`[${ANIMATE_ICONS_ATTRIBUTE}]`)) ||
      wrapper;
    // Touch has no hover: a tap would latch the animation, so skip it.
    const canHover = window.matchMedia('(hover: hover)');

    const start = () => handleRef.current?.startAnimation();
    const stop = () => handleRef.current?.stopAnimation();
    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || canHover.matches) start();
    };
    const onFocusIn = (event: FocusEvent) => {
      if ((event.target as HTMLElement).matches(':focus-visible')) start();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!area.contains(event.relatedTarget as Node | null)) stop();
    };

    area.addEventListener('pointerenter', onPointerEnter);
    area.addEventListener('pointerleave', stop);
    area.addEventListener('focusin', onFocusIn);
    area.addEventListener('focusout', onFocusOut);
    return () => {
      area.removeEventListener('pointerenter', onPointerEnter);
      area.removeEventListener('pointerleave', stop);
      area.removeEventListener('focusin', onFocusIn);
      area.removeEventListener('focusout', onFocusOut);
    };
  }, [reduceMotion, trigger]);

  return (
    <span
      ref={wrapperRef}
      data-slot="icon"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      className={cn(
        'inline-flex items-center justify-center',
        iconVariants({
          size,
          tone: tone ?? DEFAULT_TONE_BY_NAME[Svg.displayName ?? ''],
        }),
        className,
      )}
    >
      {/* Passing a ref hands control to us: the icon no longer reacts to
          its own hover, so the whole area drives it. */}
      <Svg ref={handleRef} size={PIXELS[size]} className="contents" />
    </span>
  );
}

export default AnimatedIcon;
