import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { CodeEntryPage } from './pages/CodeEntryPage';
import { HomePage } from './pages/HomePage';
import { PlanPage } from './pages/PlanPage';
import { CompanionPage } from './pages/CompanionPage';
import { NursePage } from './pages/NursePage';
import { NotFoundPage } from './pages/NotFoundPage';

/** Routes match the wireframes; see the architecture document. */
export const paths = {
  codeEntry: '/',
  home: (code: string) => `/plan/${encodeURIComponent(code)}`,
  plan: (code: string) => `/plan/${encodeURIComponent(code)}/todo`,
  companion: (code: string) => `/plan/${encodeURIComponent(code)}/acompanante`,
  nurse: '/enfermeria',
} as const;

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CodeEntryPage />} />
        <Route path="plan/:code" element={<HomePage />} />
        <Route path="plan/:code/todo" element={<PlanPage />} />
        <Route path="plan/:code/acompanante" element={<CompanionPage />} />
        <Route path="enfermeria" element={<NursePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
