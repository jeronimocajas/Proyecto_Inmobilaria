import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar         from './components/Navbar';
import Home           from './pages/Home';
import Login          from './pages/Login';
import Register       from './pages/Register';
import Search         from './pages/Search';
import PropertyDetail from './pages/PropertyDetail';
import Dashboard      from './pages/Dashboard';
import Reports        from './pages/Reports';
import AdminPanel     from './pages/AdminPanel';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={styles.loading}>Cargando...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

const styles = {
  loading: { display:'flex', justifyContent:'center', alignItems:'center',
             height:'100vh', fontSize:'1.2rem', color:'#666' }
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"             element={<Home />} />
          <Route path="/login"        element={<Login />} />
          <Route path="/register"     element={<Register />} />
          <Route path="/search"       element={<Search />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/dashboard" element={
            <PrivateRoute roles={['agente','admin']}>
              <Dashboard />
            </PrivateRoute>
          }/>
          <Route path="/reports" element={
            <PrivateRoute roles={['agente','admin']}>
              <Reports />
            </PrivateRoute>
          }/>
          <Route path="/admin" element={
            <PrivateRoute roles={['admin']}>
              <AdminPanel />
            </PrivateRoute>
          }/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
