import { Quiz } from '@/components/quiz';
import { useSession } from '@/context/session';

export default function Onboarding() {
  const { saveAnswers } = useSession();
  // Saving answers flips the root layout's guard, which takes the user into the app.
  return <Quiz onDone={saveAnswers} />;
}
