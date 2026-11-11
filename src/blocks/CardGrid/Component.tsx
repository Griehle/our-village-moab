import {
  AppleIcon,
  BookOpen01Icon,
  FavouriteIcon,
  Leaf01Icon,
  Plant01Icon,
  SparklesIcon,
  Sun01Icon,
  TreeIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import React from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const icons = {
  plant: Plant01Icon,
  leaf: Leaf01Icon,
  heart: FavouriteIcon,
  people: UserGroupIcon,
  sun: Sun01Icon,
  tree: TreeIcon,
  apple: AppleIcon,
  book: BookOpen01Icon,
  sparkle: SparklesIcon,
} as const

// Written out in full so Tailwind can see every class.
const columnClasses = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
} as const

type Props = {
  heading?: string | null
  intro?: string | null
  columns?: keyof typeof columnClasses | null
  cards?: { id?: string | null; icon?: keyof typeof icons | 'none' | null; title: string; text: string }[] | null
}

export function CardGridBlock({ heading, intro, columns, cards }: Props) {
  if (!cards?.length) return null

  return (
    <section>
      {heading || intro ? (
        <div className="mb-8 max-w-2xl">
          {heading ? <h2 className="m-0 text-3xl sm:text-4xl">{heading}</h2> : null}
          {intro ? <p className="mt-3 text-lg text-muted-foreground">{intro}</p> : null}
        </div>
      ) : null}

      <div className={`grid gap-6 ${columnClasses[columns ?? '3']}`}>
        {cards.map((card, i) => {
          const icon = card.icon && card.icon !== 'none' ? icons[card.icon] : null
          return (
            <Card key={card.id ?? i} className="h-full">
              <CardHeader>
                {icon ? (
                  <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <HugeiconsIcon icon={icon} size={26} aria-hidden="true" />
                  </div>
                ) : null}
                <CardTitle role="heading" aria-level={heading ? 3 : 2} className="font-heading text-xl">
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="m-0 text-base leading-relaxed text-muted-foreground">{card.text}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
