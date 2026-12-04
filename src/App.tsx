import { useState } from 'react';
import { ExploreGuideModal } from './components/ExploreGuideModal';
import { FieldTripsDrawer } from './components/FieldTripsDrawer';
import { InspectorDrawer } from './components/InspectorDrawer';
import { InteractionHint } from './components/InteractionHint';
import { InteriorLegend } from './components/InteriorLegend';
import { QuickJumpModal } from './components/QuickJumpModal';
import { QuickSelectorRibbon } from './components/QuickSelectorRibbon';
import { TimeControlBar } from './components/TimeControlBar';
import { TopNavHud } from './components/TopNavHud';
import { useObservatoryShortcuts } from './hooks/useObservatoryShortcuts';
import { CosmosViewport } from './scenes/CosmosViewport';
import { ObservatoryProvider, useObservatory } from './state/observatoryStore';

function ObservatoryShell() {
  const { interiorBodyId } = useObservatory();
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useObservatoryShortcuts({
    quickJumpOpen,
    setQuickJumpOpen,
    guideOpen,
    setGuideOpen,
  });

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#030614] text-slate-100">
      <CosmosViewport />
      <TopNavHud
        onOpenQuickJump={() => setQuickJumpOpen(true)}
        onOpenGuide={() => setGuideOpen((prev) => !prev)}
      />
      <QuickSelectorRibbon />
      <main className="relative z-20 flex min-h-0 flex-1 items-stretch justify-between gap-2 overflow-hidden px-2 py-2 pointer-events-none sm:gap-2.5 sm:px-2.5">
        <FieldTripsDrawer />
        {guideOpen ? (
          <ExploreGuideModal
            open={guideOpen}
            onClose={() => setGuideOpen(false)}
          />
        ) : interiorBodyId ? (
          <InteriorLegend />
        ) : (
          <InspectorDrawer />
        )}
        <InteractionHint />
      </main>
      <TimeControlBar />
      <QuickJumpModal
        open={quickJumpOpen}
        onClose={() => setQuickJumpOpen(false)}
      />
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
