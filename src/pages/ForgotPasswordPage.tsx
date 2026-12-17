import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function ForgotPasswordPage() {
  return (
    <>
      <PageHeader
        eyebrow="Account help"
        title={<>Forgot your <em className="font-medium">password</em>?</>}
        intro="Enter your email and we'll send you a reset link."
      />
      <StagePanel stage="Stage 3">The password reset request, sent by Firebase.</StagePanel>
    </>
  )
}
