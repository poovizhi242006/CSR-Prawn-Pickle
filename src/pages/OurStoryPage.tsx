import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function OurStoryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title={<>The story behind <em className="font-medium">every jar</em></>}
        intro="[Brand story introduction, supplied by CSR.]"
      />
      <StagePanel stage="Stage 6">The chapter-based story layout from the approved homepage, filled with CSR's real story.</StagePanel>
    </>
  )
}
