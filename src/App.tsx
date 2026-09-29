import { BrowserRouter, Route, Routes } from 'react-router';
import { ProfileProvider } from './lib/ProfileContext';
import { Layout } from './ui/Layout';
import { HomePage } from './pages/HomePage';
import { ChartPage } from './pages/ChartPage';
import { TransitPage } from './pages/TransitPage';
import { SynastryPage } from './pages/SynastryPage';
import { LearnDetail, LearnIndex } from './pages/LearnPage';
import './ui/ui.css';

export default function App() {
  return (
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
          </Route>
        </Routes>
      </BrowserRouter>
    </ProfileProvider>
  );
}
