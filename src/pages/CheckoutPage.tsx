import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title={<>Your <em className="font-medium">details</em></>}
        intro="Name, phone and delivery address for your order."
      />
      <StagePanel stage="Stage 4">The order-details form (sign-in required) that prepares your WhatsApp order message.</StagePanel>
    </>
  )
}
