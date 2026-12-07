import type { CSSProperties, HTMLAttributes, Ref } from 'react';
import { cn } from '../utils/cn';

/**
 * The drawing sheet every blueprint figure sits on: faint graph paper and a
 * plate frame, in `currentColor`, on a transparent page. One source of truth
 * for `PhoneSchematic` (SVG) and the canvas hero animations, so they read as
 * the same set of technical drawings.
 *
 * Sizes are in sheet units: 1 unit = 1/570 of the sheet width, the scale of
 * `PhoneSchematic`. The grid and frame keep their proportions at any width.
 *
 * The grid is a whisper behind the drawing: 7% ink in light mode, 5% in dark
 * mode (where the same opacity reads stronger on the black page). The frame
 * stays more visible so the sheet still has an edge.
 */
const CSS = `
.bp-sheet {
  --bp-grid: 0.07;
  --bp-frame: 0.25;
  isolation: isolate;
}
@media (prefers-color-scheme: dark) {
  .bp-sheet {
    --bp-grid: 0.05;
    --bp-frame: 0.16;
  }
}
.bp-paper {
  --bp-unit: calc(100cqw / 570);
  --bp-line: color-mix(in srgb, currentColor calc(var(--bp-grid) * 100%), transparent);
  /* At least 1px: thinner lines render unevenly and read as dots. */
  --bp-hairline: max(1px, calc(var(--bp-unit) * 0.6));
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border: calc(var(--bp-unit) * 2) solid
    color-mix(in srgb, currentColor calc(var(--bp-frame) * 100%), transparent);
  border-radius: calc(var(--bp-unit) * 9);
  background-image:
    linear-gradient(to right, var(--bp-line) var(--bp-hairline), transparent 0),
    linear-gradient(to bottom, var(--bp-line) var(--bp-hairline), transparent 0);
  background-size: calc(var(--bp-unit) * 13) calc(var(--bp-unit) * 13);
  background-origin: border-box;
}
`;

export interface BlueprintSheetProps extends HTMLAttributes<HTMLDivElement> {
  /** The ink colour, e.g. `text-primary`, goes in `className`. */
  className?: string;
  /** React 19 passes `ref` as a prop: no forwardRef needed. */
  ref?: Ref<HTMLDivElement>;
  style?: CSSProperties;
}

/**
 * Wraps a figure in the blueprint sheet. Set the ink with a text colour class;
 * the drawing inside reads it as `currentColor`.
 */
export function BlueprintSheet({
  children,
  className,
  ref,
  style,
  ...props
}: BlueprintSheetProps) {
  return (
    <div
      ref={ref}
      className={cn('bp-sheet relative', className)}
      // The grid and frame size in cqw, against the sheet's own width.
      style={{ containerType: 'inline-size', ...style }}
      {...props}
    >
      <style>{CSS}</style>
      <div aria-hidden="true" className="bp-paper" />
      {children}
    </div>
  );
}

export default BlueprintSheet;
