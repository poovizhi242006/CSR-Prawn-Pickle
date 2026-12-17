import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function IngredientsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Behind the flavour"
        title={<>What goes into <em className="font-medium">every jar</em></>}
        intro="The real ingredients and spices behind our pickles, supplied by CSR."
      />
      <StagePanel stage="Stage 5">The interactive ingredient explorer, using only ingredients CSR confirms.</StagePanel>
    </>
  )
}
