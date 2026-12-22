import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { PatientRoute } from './components/PatientRoute';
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
        <Route path="plan/:code" element={<PatientRoute />}>
          <Route index element={<HomePage />} />
          <Route path="todo" element={<PlanPage />} />
          <Route path="acompanante" element={<CompanionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="enfermeria" element={<NursePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
