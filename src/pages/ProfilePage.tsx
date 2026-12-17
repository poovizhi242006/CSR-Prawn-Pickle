import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        eyebrow="My account"
        title={<>Your <em className="font-medium">profile</em></>}
        intro="Your account details."
      />
      <StagePanel stage="Stage 3">Name, email, password reset and sign out (sign-in required).</StagePanel>
    </>
  )
}
