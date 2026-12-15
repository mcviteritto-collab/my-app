import { AuthForm } from '@/components/auth-form';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function SignUp() {
  useMarkInteractive();
  return <AuthForm mode="sign-up" />;
}
