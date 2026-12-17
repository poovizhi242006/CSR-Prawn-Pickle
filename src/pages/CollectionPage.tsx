import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function CollectionPage() {
  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title={<>Premium prawn <em className="font-medium">collection</em></>}
        intro="Every jar, with its Heat Scale, price and availability."
      />
      <StagePanel stage="Stage 2">The product grid with interactive cards, filters by heat and flavour, and Add to cart, all read from one product catalogue file.</StagePanel>
    </>
  )
}
