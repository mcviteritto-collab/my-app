import { router } from 'expo-router';

import { Quiz } from '@/components/quiz';
import { useSession } from '@/context/session';

export default function EditAnswers() {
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
