import { Button, Tabs } from '@atom63/ui-react'

export function Screen() {
  return (
    <div style={{ padding: 4 }} className="ml-4 p-[13px] [&_svg]:size-4">
      <button type="button">Raw</button>
      <Tabs size="default" />
      <Button variant="ghost">Edit</Button>
      <Button variant="primary">Save</Button>
      <Button variant="primary">Publish</Button>
      <Button className="bg-red-500">Delete</Button>
    </div>
  )
}
