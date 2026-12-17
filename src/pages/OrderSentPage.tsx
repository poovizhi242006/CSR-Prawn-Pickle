import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function OrderSentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Order sent"
        title={<>Thank you, we'll <em className="font-medium">confirm</em> on WhatsApp</>}
        intro="CSR will confirm the final price, availability and delivery with you directly."
      />
      <StagePanel stage="Stage 4">Confirmation of the order message and what happens next.</StagePanel>
    </>
  )
}
