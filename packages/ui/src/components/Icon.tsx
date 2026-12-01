/**
 * Icon: the design system's line icons (Lucide, 1.5px stroke, `currentColor`).
 *
 * Icons are addressed by their Lucide kebab-case name through a typed
 * registry. The registry keeps bundles small (only listed icons are shipped)
 * and turns a typo into a type error. Add an icon by importing it from
 * `lucide-react` and adding it to {@link ICONS}.
 *
 * @packageDocumentation
 */
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Clock,
  Copy,
  Info,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Minus,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sun,
  SquareTerminal,
  TriangleAlert,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { SVGAttributes } from 'react';

import { cx } from '../lib/cx.ts';

/** Registry of available icons, keyed by Lucide kebab-case name. */
const ICONS = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up-right': ArrowUpRight,
  'book-open': BookOpen,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  circle: Circle,
  'circle-alert': CircleAlert,
  'circle-check': CircleCheck,
  'circle-dot': CircleDot,
  clock: Clock,
  copy: Copy,
  info: Info,
  lock: Lock,
  'log-in': LogIn,
  'log-out': LogOut,
  mail: Mail,
  menu: Menu,
  minus: Minus,
  moon: Moon,
  play: Play,
  plus: Plus,
  'rotate-ccw': RotateCcw,
  search: Search,
  sun: Sun,
  'square-terminal': SquareTerminal,
  'triangle-alert': TriangleAlert,
  user: User,
  x: X,
} as const satisfies Record<string, LucideIcon>;

/** Name of an icon in the registry. */
export type IconName = keyof typeof ICONS;

/** Every registered icon name, for documentation and tests. */
export const iconNames = Object.keys(ICONS) as IconName[];

/** Props of {@link Icon}. */
export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
  /** Lucide kebab-case name, e.g. `"arrow-up-right"`. */
  name: IconName;
  /** Size in px. The system uses 12, 16, 20, 24 and 32. */
  size?: number;
  /** Stroke width; the brand overrides Lucide's 2 with 1.5. */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative (`aria-hidden`). */
  title?: string;
}

/**
 * Renders a registered Lucide icon with the design system defaults.
 *
 * @param props - See {@link IconProps}.
 * @returns The icon as an inline SVG.
 *
 * @example
 * ```tsx
 * <Icon name="arrow-up-right" size={16} />
 * ```
 */
export function Icon({ name, size = 16, strokeWidth = 1.5, className, title, ...rest }: IconProps) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      className={cx('al-icon', className)}
      size={size}
      strokeWidth={strokeWidth}
      data-icon={name}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
    </Glyph>
  );
}
