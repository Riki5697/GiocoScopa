import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import Home from './pages/Home';
import Authentication from './pages/Auth';
import Game from './pages/Game.tsx';

export default function App() {
  return (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Authentication />} />
            <Route path="/game" element={<Game />} />
        </Routes>
    </BrowserRouter>
  );
}
