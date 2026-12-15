import { LegalPage } from '@/components/legal-page';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';

export default function Privacy() {
  useMarkInteractive();
  return <LegalPage doc="privacy" />;
}
