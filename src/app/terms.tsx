import { LegalPage } from '@/components/legal-page';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Terms() {
  useMarkInteractive();
  return <LegalPage doc="terms" />;
}
