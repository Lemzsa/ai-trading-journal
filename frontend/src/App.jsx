// App.jsx
import React from 'react';
// 1. Import BrowserRouter, Routes, and Route
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// 2. Import your Navigation component
import Navigation from './components/Navigation';
// 3. Import all your page components
import Dashboard from './pages/Dashboard';
import TradeEntry from './pages/TradeEntry';
import TradeList from './pages/TradeList';
import Analysis from './pages/Analysis';

function App() {
  return (
    // 4. Wrap your entire app with the Router component
    <Router>
      {/* 5. The Navigation component will appear on every page */}
      <Navigation />
      {/* 6. Define your routes. The `Routes` component is like a switch statement for URLs. */}
      <Routes>
        {/* 7. Each `Route` defines a URL path and which component to show */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/trade-entry" element={<TradeEntry />} />
        <Route path="/trades" element={<TradeList />} />
        <Route path="/analysis" element={<Analysis />} />
        {/* Optional: A catch-all route for 404 errors */}
        <Route path="*" element={<div>Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;