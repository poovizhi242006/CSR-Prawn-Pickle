import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function FlavourCompassPage() {
  return (
    <>
      <PageHeader
        eyebrow="Flavour Compass"
        title={<>Which way does your <em className="font-medium">taste</em> point?</>}
        intro="Answer three quick questions and we'll point you to the jar that suits you."
      />
      <StagePanel stage="Stage 5">The interactive dial, Heat Scale step and meal step, with recommendations from the real product catalogue.</StagePanel>
    </>
  )
}
