declare module 'virtual:atom63-component-platforms' {
  export type FigmaVariableRef = {
    collection: string
    name: string
    token: string
  }

  export type ComponentSwiftUI = {
    accessibilityOutcomes: string[]
    parity: string
    renderer: string
    usage?: string
  }

  export type ComponentPlatform = {
    figma: { unsynced: string[]; variables: FigmaVariableRef[] }
    swiftUI?: ComponentSwiftUI
  }

  const platforms: Record<string, ComponentPlatform>
  export default platforms
}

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
