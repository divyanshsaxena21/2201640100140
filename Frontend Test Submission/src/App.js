import React from 'react';
import Register from './components/Register';
import Shorten from './components/Shorten';
import Analytics from './components/Analytics';

function App() {
  return (
    <div>
      <h1>URL Shortener Platform</h1>
      <Register />
      <Shorten />
      <Analytics />
    </div>
  );
}

export default App;
