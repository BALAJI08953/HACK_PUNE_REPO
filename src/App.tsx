import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AppShell from './components/layout/AppShell';
import AccountGate from './components/layout/AccountGate';
import ErrorBoundary from './components/ErrorBoundary';
import { DemoProvider } from './state/DemoContext';
import Home from './pages/Home';
import Pay from './pages/Pay';
import Markets from './pages/Markets';
import Invest from './pages/Invest';
import Raise from './pages/Raise';
import Meeting from './pages/Meeting';
import Spending from './pages/Spending';
import Plan from './pages/Plan';
import Insurance from './pages/Insurance';
import Access from './pages/Access';
import Admin from './pages/Admin';
import History from './pages/History';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';

const pageTransition = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.14 } };

function AnimatedRoutes() {
  const location = useLocation();
  if (location.pathname === '/admin') {
    return <Admin />;
  }

  return (
    <AccountGate>
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} {...pageTransition}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/pay" element={<Pay />} />
              <Route path="/markets" element={<Markets />} />
              <Route path="/invest" element={<Invest />} />
              <Route path="/spending" element={<Spending />} />
              <Route path="/raise" element={<Raise />} />
              <Route path="/meeting" element={<Meeting />} />
              <Route path="/plan" element={<Plan />} />
              <Route path="/insurance" element={<Insurance />} />
              <Route path="/access" element={<Access />} />
              <Route path="/global" element={<Navigate to="/markets" replace />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/history" element={<History />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </AccountGate>
  );
}

export default function App() {
  return <ErrorBoundary><DemoProvider><BrowserRouter><AnimatedRoutes /></BrowserRouter></DemoProvider></ErrorBoundary>;
}
