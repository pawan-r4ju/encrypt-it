import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SolvedProvider } from "./context/SolvedContext";
import Home from "./pages/Home";
import Problem from "./pages/Problem";

export default function App() {
  return (
    <AuthProvider>
      <SolvedProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/problem/:id" element={<Problem />} />
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white text-center px-4">
                  <p className="text-6xl mb-4">🌀</p>
                  <h1 className="text-2xl font-bold mb-2">404 — Page Not Found</h1>
                  <a
                    href="/"
                    className="mt-4 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors"
                  >
                    Go Home
                  </a>
                </div>
              }
            />
          </Routes>
        </BrowserRouter>
      </SolvedProvider>
    </AuthProvider>
  );
}
