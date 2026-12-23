export type ColorSwatchItemProps = {
  name: string
  variable: string
}

/** Single semantic color swatch for token documentation in MDX. */
export function ColorSwatchItem({ name, variable }: ColorSwatchItemProps) {
  return (
    <div className="mdx-color-swatch flex w-full items-center" data-slot="mdx-color-swatch">
      <div
        className="mdx-color-swatch-frame shrink-0 overflow-hidden"
        data-slot="mdx-color-swatch-frame"
      >
        <div className="size-full" style={{ backgroundColor: `var(${variable})` }} />
      </div>
      <div className="mdx-color-swatch-text flex min-w-0 flex-col">
        <div className="mdx-color-swatch-name">{name}</div>
        <div className="mdx-color-swatch-var">{variable}</div>
      </div>
    </div>
  )
}
