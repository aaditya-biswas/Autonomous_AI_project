import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './adapters/ui/components/Layout';
import { RoutesPage } from './adapters/ui/pages/RoutesPage';
import { ComparePage } from './adapters/ui/pages/ComparePage';
import { BankingPage } from './adapters/ui/pages/BankingPage';
import { PoolingPage } from './adapters/ui/pages/PoolingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<RoutesPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="banking" element={<BankingPage />} />
          <Route path="pooling" element={<PoolingPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
