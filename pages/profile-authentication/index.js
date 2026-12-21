import AuthShell from '@/components/pm/auth/AuthShell'
import PmLoginForm from '@/components/pm/auth/PmLoginForm'

// Kept for old links and for withProtected, which shows this page to signed-out students.
const ProfileAuthentication = () => (
  <AuthShell page='login'>
    <PmLoginForm />
  </AuthShell>
)

export default ProfileAuthentication
