import { CANVAS_COLOR, DRAW_COLORS } from '../../../../shared/constants.js';
import type { PadState } from '../../ink/padTools.js';
import type { Translate } from '../../lib/copy.js';
import { DRAWER_TOOL_ROW_PX } from '../../lib/phone.js';
import { cycleSize, pickColor, toggleEraser, type DrawTool } from '../../lib/tools.js';

const COLOUR_NAMES = [
  'colorBlack',
  'colorRed',
  'colorOrange',
  'colorYellow',
  'colorGreen',
  'colorBlue',
  'colorPurple',
  'colorBrown',
] as const;
const SIZE_NAMES = ['sizeSmall', 'sizeMedium', 'sizeLarge', 'sizeXL', 'sizeXXL'] as const;
const SIZE_LETTERS = ['S', 'M', 'L', 'XL', 'XXL'] as const;
/** The size button's dot, in CSS px, for S to XXL (4 to 96 grid units, compressed to fit the button). */
const SIZE_DOT_PX = [6, 12, 18, 23, 28] as const;
/** A swatch's look (the mockup's `.sw`): the colour comes from `style`. */
const SWATCH =
  'block size-10 rounded-full shadow-[0_0_0_2px_var(--color-card),0_0_0_3.5px_var(--color-edge),0_3px_0_0_var(--color-edge)]';

interface SwatchProps {
  tool: DrawTool;
  onTool: (tool: DrawTool) => void;
  disabled?: boolean;
  t: Translate;
  className?: string;
}

/**
 * The 8 colour swatches (Craft table): 40 px circles with a 2 px `card` rim, a 1.5 px `edge` ring
 * and a 3 px `edge` below, in 44 px buttons. The pen's colour gets a 3 px `pen` outline 3 px out
 * (4 in CRAFT.md; 3 keeps the end swatches' ring inside the screen at any width),
 * none while the eraser is on. Shared by the
 * drawer's toolbar and the lobby doodle pad.
 */
export function ColourSwatches({ tool, onTool, disabled, t, className = '' }: SwatchProps) {
  return (
    <div role="group" aria-label={t('colors')} className={className}>
      {DRAW_COLORS.map((colour, i) => {
        const on = !tool.eraser && tool.color === i;
        return (
          <button
            key={colour}
            type="button"
            aria-label={t(COLOUR_NAMES[i]!)}
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onTool(pickColor(tool, i))}
            // Hover brightens the ring instead of the button wash, which the swatch would hide.
            // The active swatch's focus ring sits outside its pen ring, so focus still shows on it.
            className={`group grid size-11 shrink-0 place-items-center rounded-full hover:bg-none focus-visible:outline-3 focus-visible:outline-pen disabled:opacity-40 ${on ? 'focus-visible:outline-offset-[6px]' : 'focus-visible:outline-offset-2'}`}
          >
            <span
              aria-hidden
              style={{ background: colour }}
              className={`${SWATCH} ${on ? 'outline-3 outline-offset-[3px] outline-pen' : ''}`}
            />
          </button>
        );
      })}
    </div>
  );
}

/**
 * A card button sized for the toolbar's shares: 44 px tall, the 4 px edge below it. Its focus ring
 * sits 1 px out, so it ends where the row and the screen do.
 */
const TOOL_BUTTON =
  'card-stock flex h-11 items-center justify-center text-ink transition-[translate,box-shadow] duration-120 ease-snap not-disabled:active:[--stock-e:1px] motion-safe:not-disabled:active:translate-y-[3px] not-disabled:hover:brightness-[.97] focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-pen disabled:opacity-40';

/**
 * One card button that cycles S → M → L → XL → XXL, shown as a dot of that size (the pen's colour,
 * the canvas's while erasing) and the letter in Nunito.
 */
export function SizeButton({ tool, onTool, disabled, t, className = '' }: SwatchProps) {
  const dot = SIZE_DOT_PX[tool.size] ?? SIZE_DOT_PX[1];
  return (
    <button
      type="button"
      aria-label={t('brushSize', { size: t(SIZE_NAMES[tool.size] ?? 'sizeMedium') })}
      disabled={disabled}
      onClick={() => onTool(cycleSize(tool))}
      className={`${TOOL_BUTTON} min-w-11 gap-1.5 px-2 font-num font-black ${className}`.trim()}
    >
      <span className="grid size-7 shrink-0 place-items-center" aria-hidden>
        <span
          style={{
            width: dot,
            height: dot,
            background: tool.eraser ? CANVAS_COLOR : DRAW_COLORS[tool.color],
          }}
          className="block rounded-full ring-1 ring-edge"
        />
      </span>
      <span aria-hidden>{SIZE_LETTERS[tool.size]}</span>
    </button>
  );
}

interface ToolbarProps {
  tool: DrawTool;
  onTool: (tool: DrawTool) => void;
  pad: PadState;
  onUndo: () => void;
  onClear: () => void;
  /** Paused: nothing to change until it lifts. */
  disabled: boolean;
  t: Translate;
}

/** The toolbar's line icons, drawn in `pen` (the mockup's eraser, undo and clear). */
const ICONS = {
  eraser: 'M4 16 L12 8 L18 14 L12 20 L7 20 Z M9 11 L15 17 M12 20 L20 20',
  undo: 'M9 7 L4 11 L9 15 M4 11 L14 11 Q20 11 20 16 Q20 20 15 20',
  clear: 'M5 5 L19 19 M19 5 L5 19',
} as const;

function PenIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 text-pen"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/**
 * The drawer's two 48 px toolbar rows under the pad (Drawer layout, Craft Drawer): the 8 swatches,
 * then Size, Eraser, Undo and Clear as card buttons, each with a `pen` icon. The eraser is pear card
 * stock while it's on. Undo and Clear are greyed out when they would do nothing.
 */
export function DrawToolbar({ tool, onTool, pad, onUndo, onClear, disabled, t }: ToolbarProps) {
  // Four equal shares of the row: the labels scale with the width so the longest label ("Eraser")
  // still fits its share at 360 px (as long as the Size button stays this small).
  const button = `${TOOL_BUTTON} min-w-0 flex-1 gap-0.5 overflow-hidden px-0.5 text-[clamp(0.875rem,4.4vw,1.0625rem)] leading-none whitespace-nowrap`;
  return (
    <>
      <div
        style={{ height: DRAWER_TOOL_ROW_PX }}
        className="flex w-full shrink-0 items-center justify-center px-1"
      >
        <ColourSwatches
          tool={tool}
          onTool={onTool}
          disabled={disabled}
          t={t}
          className="flex w-full max-w-md items-center justify-between"
        />
      </div>
      <div
        style={{ height: DRAWER_TOOL_ROW_PX }}
        // Top-aligned, so the 44 px buttons and their 4 px edge fill the row exactly.
        className="mx-auto flex w-full max-w-md shrink-0 items-start gap-1.5 px-1"
      >
        <SizeButton
          tool={tool}
          onTool={onTool}
          disabled={disabled}
          t={t}
          className="min-w-0 flex-1"
        />
        <button
          type="button"
          aria-pressed={tool.eraser}
          disabled={disabled}
          onClick={() => onTool(toggleEraser(tool))}
          className={`${button} ${tool.eraser ? 'card-stock-primary' : ''}`}
        >
          <PenIcon name="eraser" />
          {t('eraser')}
        </button>
        <button
          type="button"
          disabled={disabled || !pad.canUndo}
          onClick={onUndo}
          className={button}
        >
          <PenIcon name="undo" />
          {t('undo')}
        </button>
        <button
          type="button"
          disabled={disabled || !pad.canClear}
          onClick={onClear}
          className={button}
        >
          <PenIcon name="clear" />
          {t('clear')}
        </button>
      </div>
    </>
  );
}
