'use client'

import { useEntered } from '@/lib/hooks/use-entered'
import { FAMILIES, FAMILY_LABEL } from '@/lib/constants'
import { StateTag } from '@/components/ui/state-tag'
import { US_STATES, type Metrics } from '@/types'

/** Offers by state and family. The bar under each count follows its size; the number is always printed. */
export function HeatTable({ matrix }: { matrix: Metrics['matrix'] }) {
  const entered = useEntered()
  const max = Math.max(1, ...US_STATES.flatMap((s) => FAMILIES.map((f) => matrix[s][f])))
  return (
    <div role="region" aria-label="Offers by state and family, scrolls sideways on small screens" tabIndex={0} className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <table className="w-full min-w-[34rem] table-fixed border-collapse text-sm">
        <caption className="sr-only">Number of offers found, by state and offer family</caption>
        <thead>
          <tr>
            <th scope="col" className="w-20 pb-2 text-left"><span className="sr-only">State</span></th>
            {FAMILIES.map((f) => (
              <th key={f} scope="col" className="pb-2 pl-1 text-left font-mono text-[11px] font-medium uppercase tracking-wide text-mute">
                {FAMILY_LABEL[f]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {US_STATES.map((state) => (
            <tr key={state}>
              <th scope="row" className="py-1 pr-2 text-left"><StateTag state={state} /></th>
              {FAMILIES.map((f) => {
                const n = matrix[state][f]
                const shade = n / max
                return (
                  <td key={f} className="p-0.5">
                    <div className="data-mono relative flex h-11 items-center justify-center overflow-hidden rounded-lg bg-sunken transition-colors duration-200 hover:bg-rule">
                      {n}
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-ink transition-transform duration-700 ease-out" style={{ transform: `scaleX(${entered ? shade : 0})` }} />
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
