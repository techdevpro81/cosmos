import { FieldTripsDrawer } from './components/FieldTripsDrawer';
import { InspectorDrawer } from './components/InspectorDrawer';
import { QuickSelectorRibbon } from './components/QuickSelectorRibbon';
import { TimeControlBar } from './components/TimeControlBar';
import { TopNavHud } from './components/TopNavHud';
import { CosmosViewport } from './scenes/CosmosViewport';
import { ObservatoryProvider } from './state/observatoryStore';

export function App() {
  return (
    <ObservatoryProvider>
      <div className="relative w-screen h-screen overflow-hidden bg-[#030614] text-slate-100 flex flex-col">
        <CosmosViewport />
        <TopNavHud />
        <QuickSelectorRibbon />
        <main className="relative z-20 flex-1 min-h-0 flex items-stretch justify-between px-2.5 py-2 gap-2.5 pointer-events-none overflow-hidden">
          <FieldTripsDrawer />
          <InspectorDrawer />
        </main>
        <TimeControlBar />
      </div>
    </ObservatoryProvider>
  );
}

export default App;
