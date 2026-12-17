import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title={<>Let's <em className="font-medium">talk</em></>}
        intro="Questions about an order or our pickles? Reach us on WhatsApp or email."
      />
      <StagePanel stage="Stage 6">Contact details, WhatsApp button and location, once CSR provides them.</StagePanel>
    </>
  )
}
