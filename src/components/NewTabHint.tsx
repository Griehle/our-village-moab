import React from 'react'

/** Read aloud by screen readers after a link that opens a new tab (WCAG 3.2.5 advisory). */
export function NewTabHint() {
  return <span className="sr-only"> (opens in a new tab)</span>
}
