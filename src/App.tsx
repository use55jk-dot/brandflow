/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { AssetsLibrary } from './pages/AssetsLibrary';
import { ProductsLibrary } from './pages/ProductsLibrary';
import { BrandDNA } from './pages/BrandDNA';
import { CreativeStudio } from './pages/CreativeStudio';
import { MimicAgent } from './pages/MimicAgent';
import { LandingPage } from './pages/LandingPage';
import { Auth } from './pages/Auth';
import { Settings } from './pages/Settings';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/brand-dna"
              element={
                <ProtectedRoute>
                  <Layout>
                    <BrandDNA />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/creative-studio"
              element={
                <ProtectedRoute>
                  <Layout>
                    <CreativeStudio />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/mimic-agent"
              element={
                <ProtectedRoute>
                  <Layout>
                    <MimicAgent />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assets"
              element={
                <ProtectedRoute>
                  <Layout>
                    <AssetsLibrary />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProductsLibrary />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}
