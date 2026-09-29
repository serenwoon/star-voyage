import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { ProfileProvider } from './lib/ProfileContext';
import { Layout } from './ui/Layout';
import { HomePage } from './pages/HomePage';
import { ChartPage } from './pages/ChartPage';
import { TransitPage } from './pages/TransitPage';
import { SynastryPage } from './pages/SynastryPage';
import { LearnDetail, LearnIndex } from './pages/LearnPage';
import { ErrorBoundary } from './ui/ErrorBoundary';
import './ui/ui.css';

export default function App() {
  return (
    <ErrorBoundary>
      <ProfileProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="chart" element={<ChartPage />} />
              <Route path="transit" element={<TransitPage />} />
              <Route path="synastry" element={<SynastryPage />} />
              <Route path="learn" element={<LearnIndex />} />
              <Route path="learn/:kind/:id" element={<LearnDetail />} />
              <Route path="*" element={<p>찾는 페이지가 없습니다. <Link to="/">처음으로 돌아가기</Link></p>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ProfileProvider>
    </ErrorBoundary>
  );
}
