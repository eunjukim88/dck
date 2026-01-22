
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ServiceRequestList from './pages/ServiceRequestList';
import DocumentIssuance from './pages/DocumentIssuance';
import MasterData from './pages/MasterData';
import AdminSecurity from './pages/AdminSecurity';
import { ToastProvider } from './components/ToastProvider';

const App = () => {
  return (
    <ToastProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/requests" element={<ServiceRequestList />} />
            <Route path="/documents" element={<DocumentIssuance />} />
            <Route path="/master" element={<MasterData />} />
            <Route path="/admin" element={<AdminSecurity />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </ToastProvider>
  );
};

export default App;
