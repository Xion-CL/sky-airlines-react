import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Inicio from './pages/Inicio';
import QuienesSomos from './pages/QuienesSomos';
import Contacto from './pages/Contacto';
import Reservas from './pages/Reservas';
import CotizadorVuelos from './pages/CotizadorVuelos';
import CalculadoraEdad from './pages/CalculadoraEdad';
import Login from './pages/Login';
import Registro from './pages/Registro';
import { AuthProvider } from './hooks/useAuth';

import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main className="container my-4">
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/quienes-somos" element={<QuienesSomos />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/reservas" element={<Reservas />} />
              <Route path="/cotizador" element={<CotizadorVuelos />} />
              <Route path="/calculadora-edad" element={<CalculadoraEdad />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;