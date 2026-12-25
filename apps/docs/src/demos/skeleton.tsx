import { Avatar, AvatarFallback, Skeleton } from '@atom63/ui-react'

export default function SkeletonDemo() {
  return (
    <div aria-busy className="grid w-full max-w-sm grid-cols-1 gap-section">
      <div className="flex gap-group">
        <Avatar>
          <AvatarFallback>IN</AvatarFallback>
        </Avatar>
        <div className="grid flex-1 gap-tight text-sm">
          <span className="font-medium">Ines Duarte</span>
          <span className="text-pretty text-muted-foreground">
            The boat leaves at 6:40. I put your ticket in the blue folder.
          </span>
        </div>
      </div>
      <div className="flex gap-group">
        <Skeleton className="size-8" shape="circle" />
        <div className="grid flex-1 gap-item pt-tight">
          <Skeleton className="h-3 w-24" shape="text" />
          <Skeleton className="h-3 w-full" shape="text" />
          <Skeleton className="h-3 w-3/5" shape="text" />
          <Skeleton className="mt-tight h-28 w-full" />
        </div>
      </div>
    </div>
  )
}
