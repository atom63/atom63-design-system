/**
 * Internal primitives whose answer is a plain value, not a public token. The
 * in-component z-layers order siblings inside one component, which a plain
 * z-index of 10 or less does (`raw-z-index` lets it pass); the public
 * `--a63-layer-*` order is for stacking across components (#702).
 */
export const PLAIN_VALUES = {
  '--z-layer-below': { utility: '-z-1', css: 'z-index: -1' },
  '--z-layer-default': { utility: 'z-0', css: 'z-index: 0' },
  '--z-layer-base': { utility: 'z-10', css: 'z-index: 10' },
}

/** @param {string} name */
export const plainValueHint = name => {
  const plain = Object.hasOwn(PLAIN_VALUES, name) ? PLAIN_VALUES[name] : null
  return plain
    ? ` Inside a component, order siblings with a plain \`${plain.utility}\` (\`${plain.css}\` in CSS), the same value; public layers are for stacking across components.`
    : null
}
