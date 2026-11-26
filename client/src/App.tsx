import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from './lib/router.js';
import { Landing } from './pages/Landing.js';
import { Play } from './pages/Play.js';

// The Screen is its own chunk so the player page never downloads it (spec: Performance budget).
const Screen = lazy(() => import('./pages/Screen.js').then((m) => ({ default: m.Screen })));
// The admin (F80) is for whoever runs the server: its own chunk, linked from nothing in the game.
const Admin = lazy(() => import('./pages/admin/Admin.js'));
// Dev tool: fake players. `vite build` folds `import.meta.env.DEV` to false, so a production bundle
// has neither this route nor the bots chunk.
const DevBots = import.meta.env.DEV ? lazy(() => import('./pages/DevBots.js')) : null;
// Dev tool: every Craft table primitive on one page (F56, F97), to compare with the mockup.
const DevCraft = import.meta.env.DEV ? lazy(() => import('./pages/DevCraft.js')) : null;

/** The route table, without a router, so tests can mount it in a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/play/:code" element={<Play />} />
      <Route
        path="/screen/:code"
        element={
          <Suspense fallback={null}>
            <Screen />
          </Suspense>
        }
      />
      <Route
        path="/admin"
        element={
          <Suspense fallback={null}>
            <Admin />
          </Suspense>
        }
      />
      {DevBots && (
        <Route
          path="/dev/bots/:code"
          element={
            <Suspense fallback={null}>
              <DevBots />
            </Suspense>
          }
        />
      )}
      {DevCraft && (
        <Route
          path="/dev/craft"
          element={
            <Suspense fallback={null}>
              <DevCraft />
            </Suspense>
          }
        />
      )}
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
