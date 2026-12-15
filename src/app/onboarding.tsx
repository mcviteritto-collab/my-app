import { Quiz } from '@/components/quiz';
import { useSession } from '@/context/session';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Onboarding() {
  useMarkInteractive();
  const { saveAnswers } = useSession();
  // Saving answers flips the root layout's guard, which takes the user into the app.
  return <Quiz onDone={saveAnswers} />;
}
