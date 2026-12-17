import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function SignInPage() {
  return (
    <>
      <PageHeader
        eyebrow="Welcome back"
        title={<>Sign <em className="font-medium">in</em></>}
        intro="Sign in to place your order."
      />
      <StagePanel stage="Stage 3">The approved Seal sign-in card with all its animations, connected to Firebase email and Google sign-in.</StagePanel>
    </>
  )
}
