import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function ResetPasswordPage() {
  return (
    <>
      <PageHeader
        eyebrow="Account help"
        title={<>Choose a new <em className="font-medium">password</em></>}
        intro="Set a new password for your account."
      />
      <StagePanel stage="Stage 3">Handles the reset link from Firebase's email.</StagePanel>
    </>
  )
}
