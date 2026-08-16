import { getLocalTakeoutData } from '@/lib/data';
import DeficitDashboard from '@/features/deficit-engine/DeficitDashboard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const localMenuData = await getLocalTakeoutData('95376');

  return (
    <main className="min-h-screen bg-slate-950 selection:bg-cyan-500/30">
      <DeficitDashboard localMenuData={localMenuData} />
    </main>
  );
}
