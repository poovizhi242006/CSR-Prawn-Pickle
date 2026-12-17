import { useParams } from 'react-router-dom'
import { HeatScale } from '../components/ui/HeatScale'
import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function ProductDetailsPage() {
  const { slug = '' } = useParams()
  return (
    <>
      <PageHeader
        eyebrow="Product"
        title="[PRODUCT NAME]"
        intro={
          <span className="flex flex-wrap items-center gap-4">
            <span>₹[PRICE]</span>
            <HeatScale level={0} />
            <span className="text-mute">Address: /collection/{slug}</span>
          </span>
        }
      />
      <StagePanel stage="Stage 2">
        Product photos, description, price, ingredients, Heat Scale, availability, the Story Behind the Jar, pairings,
        Add to cart and Share a Jar, all loaded from the product catalogue by this page's address.
      </StagePanel>
    </>
  )
}
