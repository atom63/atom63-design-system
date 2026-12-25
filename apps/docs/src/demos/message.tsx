import { Avatar, AvatarFallback, Message, MessageEvent, MessageList } from '@atom63/ui-react'

const ADA = (
  <Avatar hue="violet" size="sm">
    <AvatarFallback>AL</AvatarFallback>
  </Avatar>
)

function Lake() {
  return (
    <svg aria-label="A lake below two mountains at sunrise" role="img" viewBox="0 0 240 150">
      <rect className="fill-category-indigo-subtle" height="150" width="240" />
      <circle className="fill-category-amber" cx="164" cy="62" r="15" />
      <g className="fill-category-indigo">
        <path d="M0 104 52 40l36 38 24-18 46 44 32-24 50 26v44H0z" opacity="0.3" />
        <path d="M0 104c44-18 78-12 112 0h128v46H0z" opacity="0.55" />
      </g>
      <path
        className="stroke-category-amber"
        d="M150 116h30M142 126h34M154 136h14"
        opacity="0.7"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  )
}

export default function MessageDemo() {
  return (
    <MessageList aria-label="Messages with Ada" className="w-full max-w-sm">
      <MessageEvent>Today</MessageEvent>
      <Message avatar={ADA} label="Ada" media={<Lake />} position="first">
        View from the cabin this morning
      </Message>
      <Message avatar={ADA} label="Ada" position="last" time="9:12">
        Still coming on Saturday?
      </Message>
      <Message direction="outgoing" label="You" position="first">
        Wouldn’t miss it
      </Message>
      <Message direction="outgoing" label="You" position="last" status="read" time="9:14">
        I’ll bring the coffee
      </Message>
    </MessageList>
  )
}
