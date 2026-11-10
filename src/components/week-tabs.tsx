import { Segments } from '@/components/kit';

/** "Week 1 · Week 2 · …" tabs for a meal plan's weekly menus. */
export function WeekTabs({ count, value, onChange }: { count: number; value: number; onChange: (week: number) => void }) {
  const options = Array.from({ length: count }, (_, i) => ({ id: String(i + 1), label: `Week ${i + 1}` }));
  return <Segments options={options} value={String(value)} onChange={(id) => onChange(Number(id))} />;
}
