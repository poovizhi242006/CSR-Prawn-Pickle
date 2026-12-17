import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function CartPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your cart"
        title={<>Order <em className="font-medium">summary</em></>}
        intro="Review your jars and quantities. You can browse and add to your cart without an account."
      />
      <StagePanel stage="Stage 4">Cart items, quantities, estimated subtotal and the continue-to-order button, which asks for sign-in.</StagePanel>
    </>
  )
}
