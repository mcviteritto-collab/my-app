import { AuthForm } from '@/components/auth-form';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function SignIn() {
  useMarkInteractive();
  return <AuthForm mode="sign-in" />;
}
