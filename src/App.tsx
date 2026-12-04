import { FieldTripsDrawer } from './components/FieldTripsDrawer';
import { InspectorDrawer } from './components/InspectorDrawer';
import { InteriorLegend } from './components/InteriorLegend';
import { QuickSelectorRibbon } from './components/QuickSelectorRibbon';
import { TimeControlBar } from './components/TimeControlBar';
import { TopNavHud } from './components/TopNavHud';
import { CosmosViewport } from './scenes/CosmosViewport';
import { ObservatoryProvider, useObservatory } from './state/observatoryStore';

function ObservatoryShell() {
  const { interiorBodyId } = useObservatory();

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#030614] text-slate-100">
      <CosmosViewport />
      <TopNavHud />
      <QuickSelectorRibbon />
      <main className="relative z-20 flex min-h-0 flex-1 items-stretch justify-between gap-2 overflow-hidden px-2 py-2 pointer-events-none sm:gap-2.5 sm:px-2.5">
        <FieldTripsDrawer />
        {interiorBodyId ? <InteriorLegend /> : <InspectorDrawer />}
      </main>
      <TimeControlBar />
    </div>
  );
}

export function App() {
  return (
    <ObservatoryProvider>
      <ObservatoryShell />
    </ObservatoryProvider>
  );
}

export default App;
