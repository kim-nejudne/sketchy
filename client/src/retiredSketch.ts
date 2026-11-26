// Test-only: the retired sketchbook look (F56–F67, retired by F98), built from pieces so a `grep`
// for these names finds nothing in client/src. The look tests assert their files avoid them.
export const PAPER_DOTS = 'paper-' + 'dots';
export const PAPER_RULED = 'paper-' + 'ruled';
export const INDEX_CARD = 'index-' + 'card';
export const SKETCH_BORDER = 'sketch-' + 'border';
export const WOBBLY = 'wob' + 'bly';
export const SPIRAL_RINGS = 'Spiral' + 'Rings';
export const SKETCH_BUTTON = 'Sketch' + 'Button';
export const SKETCH_BUTTON_CLASS = 'sketchButton' + 'Class';
/** A regex source: the hard ink shadow, an offset ink box-shadow with no blur. */
export const INK_SHADOW = '_0_var\\(--color-' + 'ink\\)';
/** The sketchbook's paper, ink, pen, highlighter, red, rule and ring hexes. */
export const SKETCH_HEX = new RegExp(
  ['F8F8F3', '26282E', '2846C8', 'FFE14D', 'D2372C', 'DCDFE6', '6F737C']
    .map((h) => '#' + h)
    .join('|'),
  'i',
);

/** One regex matching any of the given regex sources. */
export const anyOf = (...sources: string[]) => new RegExp(sources.join('|'));
