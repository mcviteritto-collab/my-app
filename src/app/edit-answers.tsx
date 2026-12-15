import { router } from 'expo-router';

import { Quiz } from '@/components/quiz';
import { useSession } from '@/context/session';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function EditAnswers() {
  useMarkInteractive();
  const { profile, saveAnswers } = useSession();
  return (
    <Quiz
      initial={profile.answers}
      onDone={(answers) => {
        saveAnswers(answers);
        router.back();
      }}
    />
  );
}
