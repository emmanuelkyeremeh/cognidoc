import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAI } from "./hooks/useAI";
import Dashboard from "./pages/Dashboard";
import UploadPage from "./pages/UploadPage";
import DocChatPage from "./pages/DocChatPage";
import SettingsPage from "./pages/SettingsPage";
import AboutPage from "./pages/AboutPage";
import AILoadingScreen from "./components/AILoadingScreen";
import { Toaster } from "sonner";

function AppContent() {
  const { isInitialized, isLoading, error } = useAI();

  if (error) {
    return <AILoadingScreen onError={error} />;
  }

  if (!isInitialized || isLoading) {
    return <AILoadingScreen />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/document/:id" element={<DocChatPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
