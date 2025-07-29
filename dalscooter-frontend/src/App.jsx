import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthHandler from "./components/auth/AuthHandler";
import DemoDashboard from "./components/dashboard/DemoDashboard";
import "./styles/App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthHandler className="auth-container" />} />
        <Route
          path="/dashboard"
          element={<AuthHandler className="auth-container" />}
        />
        <Route
          path="/demo"
          element={
            <DemoDashboard
              userType="guest"
              onLogout={() => (window.location.href = "/")}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
