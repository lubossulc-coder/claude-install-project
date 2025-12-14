import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Voting from './pages/Voting';
import Results from './pages/Results';

function App() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/vote" element={<Voting />} />
        <Route path="/results" element={<Results />} />
      </Routes>
    </div>
  );
}

export default App;
