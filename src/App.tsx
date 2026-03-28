import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { usePersona } from './context/PersonaContext';
import { UserDashboard } from './pages/UserDashboard';
import { AgentDashboard } from './pages/AgentDashboard';

function App() {
  const { persona } = usePersona();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* All protected routes rendered through Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={persona === 'USER' ? <UserDashboard /> : <AgentDashboard />} />
      </Route>
    </Routes>
  );
}

export default App;
