import { Suspense } from 'react'
import { ResultsPage } from '@/components/results/results-page'

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResultsPage />
    </Suspense>
  )
}
