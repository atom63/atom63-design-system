import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@atom63/ui-react'

const QUESTIONS = [
  {
    answer:
      'Yes. Plans move up or down at any time, and the difference is settled on the next bill.',
    question: 'Can I change my plan later?',
  },
  {
    answer: 'Everything stays readable for 90 days, then it is deleted from every backup.',
    question: 'What happens to my files if I cancel?',
  },
  {
    answer: 'Students and teachers get half off. Write to us from your school address.',
    question: 'Is there a discount for schools?',
  },
]

export default function AccordionDemo() {
  return (
    <Accordion className="w-full max-w-md" defaultValue={[QUESTIONS[0]?.question]}>
      {QUESTIONS.map(({ answer, question }) => (
        <AccordionItem key={question} value={question}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionContent>{answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
