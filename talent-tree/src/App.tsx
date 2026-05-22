import { useEffect } from "react";
import { MASTER_CATALOG } from "./data/catalog";
import { VINYL_PROFILE } from "./data/vinyl-profile";
import { StoreProvider, useAction, useStore } from "./state/store";
import { TopBar } from "./components/TopBar";
import { Sidebar } from "./components/Sidebar";
import { TreeCanvas } from "./components/TreeCanvas";
import { DetailPanel } from "./components/DetailPanel";
import { DiffPanel } from "./components/DiffPanel";

export function App() {
  return (
    <StoreProvider catalog={MASTER_CATALOG} initialProfile={VINYL_PROFILE}>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const store = useStore();
  const act = useAction();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      const meta = e.metaKey || e.ctrlKey;
      if (meta && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        act("undo");
      } else if (
        (meta && e.shiftKey && e.key.toLowerCase() === "z") ||
        (meta && e.key.toLowerCase() === "y")
      ) {
        e.preventDefault();
        act("redo");
      } else if (e.key === "Escape") {
        act("select", null);
      } else if (e.key === "1") {
        act("setPivot", "software");
      } else if (e.key === "2") {
        act("setPivot", "journey");
      } else if (e.key === "3") {
        act("setPivot", "bereich");
      } else if (e.key === "0") {
        act("resetView");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);

  return (
    <div className="flex h-full w-full flex-col">
      <TopBar />
      <div className="relative flex min-h-0 flex-1">
        <Sidebar />
        <main className="relative min-w-0 flex-1">
          <TreeCanvas />
        </main>
        {store.uiMode === "diff" ? (
          <div className="h-full w-[360px] shrink-0">
            <DiffPanel />
          </div>
        ) : (
          <aside className="parchment h-full w-[380px] shrink-0 border-l border-slate-800">
            <DetailPanel />
          </aside>
        )}
      </div>
      <BottomBar />
    </div>
  );
}

function BottomBar() {
  const store = useStore();
  return (
    <footer className="parchment flex items-center justify-between border-t border-slate-800 px-5 py-1.5 text-[10px] text-slate-500">
      <div className="flex items-center gap-3">
        <span className="font-mono">
          {store.history.past.length}/{store.history.past.length + 1 + store.history.future.length}{" "}
          Frames
        </span>
        <span className="text-slate-600">·</span>
        <span>letzte Aktion: {store.history.present.label}</span>
      </div>
      <div className="flex items-center gap-3 font-mono">
        <kbd className="rounded bg-ink-800 px-1.5 py-0.5">⌘Z</kbd>
        <span>Undo</span>
        <kbd className="rounded bg-ink-800 px-1.5 py-0.5">1/2/3</kbd>
        <span>Pivot</span>
        <kbd className="rounded bg-ink-800 px-1.5 py-0.5">0</kbd>
        <span>Center</span>
      </div>
    </footer>
  );
}
