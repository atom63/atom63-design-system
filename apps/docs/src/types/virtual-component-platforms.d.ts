declare module 'virtual:atom63-component-tokens' {
  export type InspectKind =
    | 'color'
    | 'font-family'
    | 'font-size'
    | 'font-weight'
    | 'line-height'
    | 'radius'
    | 'shadow'
    | 'size'

  export type ComponentTokens = {
    components: Record<string, string[]>
    public: string[]
    kinds: Record<string, InspectKind>
  }

  const tokens: ComponentTokens
  export default tokens
}
