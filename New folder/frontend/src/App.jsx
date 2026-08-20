import { useState } from 'react';
import LandingPage from './components/LandingPage';
import InterviewSession from './components/InterviewSession';
import ResultsDashboard from './components/ResultsDashboard';

function App() {
  const [stage, setStage] = useState('landing'); // landing, interview, results
  const [sessionId, setSessionId] = useState(null);
  const [results, setResults] = useState(null);

  const startInterview = (id) => {
    setSessionId(id);
    setStage('interview');
  };

  const endInterview = (data) => {
    setResults(data);
    setStage('results');
  };

  const reset = () => {
    setStage('landing');
    setSessionId(null);
    setResults(null);
  };

  // During interview, render fullscreen without header/footer
  if (stage === 'interview') {
    return (
      <InterviewSession sessionId={sessionId} onEnd={endInterview} />
    );
  }

  // Landing and Results also render without header/footer
  return (
    <>
      {stage === 'landing' && <LandingPage onStart={startInterview} />}
      {stage === 'results' && <ResultsDashboard results={results} onReset={reset} />}
    </>
  );
}

export default App;
