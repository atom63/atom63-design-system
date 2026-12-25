import { Item, ItemContent, ItemGroup, ItemMeta, ItemTitle, SearchField } from '@atom63/ui-react'
import { useState } from 'react'

const PROJECTS = [
  { edited: '2h ago', name: 'Spring campaign' },
  { edited: 'Yesterday', name: 'Summer lookbook' },
  { edited: 'Monday', name: 'Annual report' },
  { edited: 'Dec 4', name: 'Studio website' },
]

export default function SearchFieldDemo() {
  const [query, setQuery] = useState('')
  const found = PROJECTS.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="grid h-60 w-full max-w-sm grid-cols-1 content-start gap-group">
      <SearchField
        aria-label="Search projects"
        onValueChange={setQuery}
        placeholder="Search projects"
        value={query}
      />
      {found.length > 0 ? (
        <ItemGroup aria-label="Projects">
          {found.map(({ edited, name }) => (
            <Item key={name} size="xs">
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
              </ItemContent>
              <ItemMeta>{edited}</ItemMeta>
            </Item>
          ))}
        </ItemGroup>
      ) : (
        <p className="text-center text-sm text-muted-foreground">No project matches “{query}”.</p>
      )}
    </div>
  )
}
