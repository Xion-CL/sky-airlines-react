import React from 'react';
import { Link } from 'react-router-dom';

const Inicio = () => {
  return (
    <div className="inicio-container">
      <div className="jumbotron bg-primary text-white text-center py-5 rounded">
        <h1 className="display-4">Bienvenido a Sky Airlines</h1>
        <p className="lead">Tu mejor opción para viajar por Chile</p>
        <hr className="my-4" />
        <p>Cotiza y reserva tus vuelos en tiempo real con los mejores precios</p>
        <div className="mt-4">
          <Link className="btn btn-light btn-lg me-3" to="/cotizador">
            Cotizar Vuelo
          </Link>
          <Link className="btn btn-outline-light btn-lg" to="/reservas">
            Ver Reservas
          </Link>
        </div>
      </div>

      <div className="row mt-5">
        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-cash-coin display-4 text-primary"></i>
              <h5 className="card-title mt-3">Precios en Tiempo Real</h5>
              <p className="card-text">
                Cotizamos tus vuelos usando la UF, Dólar y Euro actualizado del día
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-shield-check display-4 text-success"></i>
              <h5 className="card-title mt-3">Datos Seguros</h5>
              <p className="card-text">
                Tu información está encriptada y protegida en nuestro sistema
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body text-center">
              <i className="bi bi-airplane display-4 text-info"></i>
              <h5 className="card-title mt-3">Vuelos Nacionales</h5>
              <p className="card-text">
                Conectamos las principales ciudades de Chile
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inicio;