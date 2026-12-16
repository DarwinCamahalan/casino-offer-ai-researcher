import { cn } from '@/lib/utils'

interface DataTable {
  caption: string
  head: string[]
  rows: (string | number)[][]
}

interface ChartFrameProps {
  title: string
  description: string
  table: DataTable
  className?: string
  children: React.ReactNode
}

/** A chart with a caption and a plain table of the same numbers, for screen readers and for checking values. */
export function ChartFrame({ title, description, table, className, children }: ChartFrameProps) {
  return (
    <figure className={cn('min-w-0', className)} aria-label={title}>
      <figcaption className="mb-4">
        <span className="block font-display text-xl leading-tight">{title}</span>
        <span className="mt-0.5 block text-sm text-mute">{description}</span>
      </figcaption>
      <div role="img" aria-label={`${title}. ${description} A table of the values follows.`}>
        {children}
      </div>
      <details className="mt-3 text-sm">
        <summary className="inline-block cursor-pointer rounded text-xs font-medium text-mute underline underline-offset-4 hover:text-ink">View as table</summary>
        <div className="mt-2 max-h-64 overflow-auto border border-rule">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">{table.caption}</caption>
            <thead className="sticky top-0 bg-sunken">
              <tr>
                {table.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i} className="border-t border-rule">
                  {row.map((cell, j) => (
                    <td key={j} className="data-mono px-3 py-1.5">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
