import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthHandler from './components/auth/AuthHandler';
import './styles/App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthHandler className="auth-container" />} />
        <Route path="/dashboard" element={<AuthHandler className="auth-container" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;