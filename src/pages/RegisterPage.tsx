import { PageHeader } from '../components/ui/PageHeader'
import { StagePanel } from '../components/ui/StagePanel'

export default function RegisterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Create account"
        title={<>Join <em className="font-medium">CSR</em></>}
        intro="Create an account to place orders."
      />
      <StagePanel stage="Stage 3">Registration: full name, email, password and confirm password, plus Google sign-up.</StagePanel>
    </>
  )
}
