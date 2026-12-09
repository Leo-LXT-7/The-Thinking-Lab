import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PlatformLayout from './components/PlatformLayout';
import HomePage from './pages/HomePage';
import LibraryPage from './pages/LibraryPage';
import BookPage from './pages/BookPage';
import ResourcesPage from './pages/ResourcesPage';
import WisdomPage from './pages/WisdomPage';
import UpcomingPage from './pages/UpcomingPage';
import NotFoundPage from './pages/NotFoundPage';

const ReaderPage = lazy(() => import('./pages/ReaderPage'));

function ReaderLoading() {
  return (
    <div className="reader-loading" role="status" aria-live="polite">
      <span className="reader-loading-mark">The Thinking Lab</span>
      <span>Opening the book…</span>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<PlatformLayout />}>
        <Route index element={<HomePage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="wisdom" element={<WisdomPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="book/:slug" element={<BookPage />} />
        <Route path="upcoming/:slug" element={<UpcomingPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route
        path="read/:slug"
        element={
          <Suspense fallback={<ReaderLoading />}>
            <ReaderPage />
          </Suspense>
        }
      />
    </Routes>
  );
}
