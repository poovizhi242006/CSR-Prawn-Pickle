import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function PairingsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Perfect food pairings"
        title={<>Made for the meals <em className="font-medium">you love</em></>}
        intro="Rice, curd rice, dosa, idli, chapati and more. Pairings to be confirmed by CSR."
      />
      <StagePanel stage="Stage 5">Interactive pairing cards linking each meal to the matching jars.</StagePanel>
    </>
  )
}
