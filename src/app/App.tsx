import { Navigate, Route, Routes } from 'react-router';
import { AdultGuard } from '@/features/educators/AdultGuard';
import { EducatorsFoundationPage } from '@/features/educators/EducatorsFoundationPage';
import { DiplomaPage } from '@/features/foundation/DiplomaPage';
import { NotebookFoundationPage } from '@/features/foundation/NotebookFoundationPage';
import { GameRunnerPage } from '@/features/games/GameRunnerPage';
import { GamesHubPage } from '@/features/games/GamesHubPage';
import { HomePage } from '@/features/home/HomePage';
import { MissionRunnerPage } from '@/features/missions/MissionRunnerPage';
import { MissionsHubPage } from '@/features/missions/MissionsHubPage';
import { TerrariumPage } from '@/features/terrarium/TerrariumPage';
import { AppShell } from './shells/AppShell';

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/missions" element={<MissionsHubPage />} />
        <Route path="/missions/:missionId" element={<MissionRunnerPage />} />
        <Route path="/jeux" element={<GamesHubPage />} />
        <Route path="/jeux/:gameId" element={<GameRunnerPage />} />
        <Route path="/terrarium" element={<TerrariumPage />} />
        <Route path="/carnet" element={<NotebookFoundationPage />} />
        <Route path="/carnet/diplome" element={<DiplomaPage />} />
        <Route
          path="/adultes"
          element={
            <AdultGuard>
              <EducatorsFoundationPage />
            </AdultGuard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
