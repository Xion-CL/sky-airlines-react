import React, { useState, useEffect } from 'react';
import Pasajero from '../models/Pasajero';
import Vuelo from '../models/Vuelo';
import Reserva from '../models/Reserva';
import { validarRUT, formatearRUT } from '../utils/validadorRUT';
import { calcularEdad } from '../utils/calculadoraEdad';
import { calcularPrecioVuelo } from '../services/mindicadorAPI';

const Reservas = () => {
  const [reservas, setReservas] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [reservaEditando, setReservaEditando] = useState(null);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    rut: '',
    nombre: '',
    apellido: '',
    fechaNacimiento: '',
    email: '',
    telefono: '',
    pasaporte: '',
    origen: 'PUQ',
    destino: 'SCL',
    fechaVuelo: '',
    precioBaseUF: 0.15,
    moneda: 'CLP'
  });

  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  const aeropuertos = [
    { codigo: 'PUQ', nombre: 'Punta Arenas' },
    { codigo: 'SCL', nombre: 'Santiago' },
    { codigo: 'IPC', nombre: 'Isla de Pascua' },
    { codigo: 'ANF', nombre: 'Antofagasta' }
  ];

  const monedas = [
    { codigo: 'CLP', nombre: 'Pesos Chilenos' },
    { codigo: 'UF', nombre: 'UF' },
    { codigo: 'USD', nombre: 'Dólar' },
    { codigo: 'EUR', nombre: 'Euro' }
  ];

  // Cargar reservas al montar
  useEffect(() => {
    cargarReservas();
  }, []);

  const cargarReservas = () => {
    const reservasData = Reserva.listarTodas();
    setReservas(reservasData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpiar error del campo al modificar
    if (errores[name]) {
      setErrores(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    // Validar RUT
    if (!validarRUT(formData.rut)) {
      nuevosErrores.rut = 'RUT inválido';
    }

    // Validar campos requeridos
    if (!formData.nombre.trim()) {
      nuevosErrores.nombre = 'Nombre es requerido';
    }

    if (!formData.apellido.trim()) {
      nuevosErrores.apellido = 'Apellido es requerido';
    }

    if (!formData.fechaNacimiento) {
      nuevosErrores.fechaNacimiento = 'Fecha de nacimiento es requerida';
    } else {
      const edad = calcularEdad(new Date(formData.fechaNacimiento));
      if (edad < 18) {
        nuevosErrores.fechaNacimiento = 'Debe ser mayor de 18 años';
      }
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      nuevosErrores.email = 'Email inválido';
    }

    // Validar teléfono
    if (!/^\+?[\d\s-]{8,}$/.test(formData.telefono)) {
      nuevosErrores.telefono = 'Teléfono inválido';
    }

    if (!formData.pasaporte.trim()) {
      nuevosErrores.pasaporte = 'Pasaporte es requerido';
    }

    if (!formData.fechaVuelo) {
      nuevosErrores.fechaVuelo = 'Fecha de vuelo es requerida';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validarFormulario()) {
      setMensaje('Por favor corrija los errores en el formulario');
      return;
    }

    try {
      // Crear pasajero
      const pasajero = new Pasajero(
        formatearRUT(formData.rut),
        formData.nombre,
        formData.apellido,
        formData.fechaNacimiento,
        formData.email,
        formData.telefono,
        formData.pasaporte
      );

      // Crear vuelo
      const idVuelo = modoEdicion ? reservaEditando.getVuelo().getId() : Date.now();
      const vuelo = new Vuelo(
        idVuelo,
        formData.origen,
        formData.destino,
        formData.fechaVuelo,
        formData.precioBaseUF,
        100, // asientos disponibles
        'Sky Airline'
      );

      // Calcular precio
      const precioData = await calcularPrecioVuelo(formData.precioBaseUF, formData.moneda);

      if (modoEdicion) {
        // Actualizar reserva existente
        const reservaActualizada = new Reserva(
          reservaEditando.getId(),
          pasajero,
          vuelo,
          new Date(),
          'confirmada',
          precioData.valor,
          formData.moneda
        );
        await reservaActualizada.actualizar();
        setMensaje('Reserva actualizada correctamente');
      } else {
        // Crear nueva reserva
        const nuevaReserva = new Reserva(
          Date.now(),
          pasajero,
          vuelo,
          new Date(),
          'confirmada',
          precioData.valor,
          formData.moneda
        );
        await nuevaReserva.crear();
        setMensaje('Reserva creada correctamente');
      }

      // Limpiar formulario y recargar
      limpiarFormulario();
      cargarReservas();
      setMostrarFormulario(false);
      setModoEdicion(false);
      setReservaEditando(null);

    } catch (error) {
      console.error('Error al guardar reserva:', error);
      setMensaje('Error al guardar la reserva');
    }
  };

  const handleEditar = (reserva) => {
    setReservaEditando(reserva);
    setModoEdicion(true);
    
    // Cargar datos en el formulario
    const pasajero = reserva.getPasajero();
    const vuelo = reserva.getVuelo();
    
    setFormData({
      rut: pasajero.getRut(),
      nombre: pasajero.getNombre(),
      apellido: pasajero.getApellido(),
      fechaNacimiento: pasajero.getFechaNacimiento().toISOString().split('T')[0],
      email: pasajero.getEmail(),
      telefono: pasajero.getTelefono(),
      pasaporte: pasajero.getPasaporte(),
      origen: vuelo.getOrigen(),
      destino: vuelo.getDestino(),
      fechaVuelo: vuelo.getFecha().toISOString().split('T')[0],
      precioBaseUF: vuelo.getPrecioBaseUF(),
      moneda: reserva.getMoneda()
    });
    
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Está seguro de eliminar esta reserva?')) {
      try {
        Reserva.eliminar(id);
        setMensaje('Reserva eliminada correctamente');
        cargarReservas();
      } catch (error) {
        console.error('Error al eliminar:', error);
        setMensaje('Error al eliminar la reserva');
      }
    }
  };

  const handleNuevo = () => {
    limpiarFormulario();
    setModoEdicion(false);
    setReservaEditando(null);
    setMostrarFormulario(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelar = () => {
    limpiarFormulario();
    setMostrarFormulario(false);
    setModoEdicion(false);
    setReservaEditando(null);
    setErrores({});
  };

  const limpiarFormulario = () => {
    setFormData({
      rut: '',
      nombre: '',
      apellido: '',
      fechaNacimiento: '',
      email: '',
      telefono: '',
      pasaporte: '',
      origen: 'PUQ',
      destino: 'SCL',
      fechaVuelo: '',
      precioBaseUF: 0.15,
      moneda: 'CLP'
    });
    setErrores({});
    setMensaje('');
  };

  return (
    <div className="reservas-container">
      <h2 className="text-center mb-4">Gestión de Reservas - Sky Airlines</h2>

      {mensaje && (
        <div className={`alert ${mensaje.includes('Error') ? 'alert-danger' : 'alert-success'} alert-dismissible fade show`} role="alert">
          {mensaje}
          <button type="button" className="btn-close" onClick={() => setMensaje('')}></button>
        </div>
      )}

      {/* Botón Nuevo */}
      <div className="mb-3">
        <button 
          className="btn btn-primary" 
          onClick={handleNuevo}
          style={{ display: mostrarFormulario ? 'none' : 'inline-block' }}
        >
          + Nueva Reserva
        </button>
      </div>

      {/* Formulario */}
      {mostrarFormulario && (
        <div className="card mb-4" id="formularioReserva">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              {modoEdicion ? 'Editar Reserva' : 'Nueva Reserva'}
            </h5>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <h6 className="mb-3">Datos del Pasajero</h6>
              
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="rut" className="form-label">RUT *</label>
                  <input
                    type="text"
                    id="rut"
                    name="rut"
                    className={`form-control ${errores.rut ? 'is-invalid' : ''}`}
                    value={formData.rut}
                    onChange={handleChange}
                    placeholder="12.345.678-9"
                  />
                  {errores.rut && <div className="invalid-feedback">{errores.rut}</div>}
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="nombre" className="form-label">Nombre *</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    className={`form-control ${errores.nombre ? 'is-invalid' : ''}`}
                    value={formData.nombre}
                    onChange={handleChange}
                  />
                  {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="apellido" className="form-label">Apellido *</label>
                  <input
                    type="text"
                    id="apellido"
                    name="apellido"
                    className={`form-control ${errores.apellido ? 'is-invalid' : ''}`}
                    value={formData.apellido}
                    onChange={handleChange}
                  />
                  {errores.apellido && <div className="invalid-feedback">{errores.apellido}</div>}
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="fechaNacimiento" className="form-label">Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    id="fechaNacimiento"
                    name="fechaNacimiento"
                    className={`form-control ${errores.fechaNacimiento ? 'is-invalid' : ''}`}
                    value={formData.fechaNacimiento}
                    onChange={handleChange}
                  />
                  {errores.fechaNacimiento && <div className="invalid-feedback">{errores.fechaNacimiento}</div>}
                </div>
              </div>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="email" className="form-label">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className={`form-control ${errores.email ? 'is-invalid' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errores.email && <div className="invalid-feedback">{errores.email}</div>}
                </div>

                <div className="col-md-4 mb-3">
                  <label htmlFor="telefono" className="form-label">Teléfono *</label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    className={`form-control ${errores.telefono ? 'is-invalid' : ''}`}
                    value={formData.telefono}
                    onChange={handleChange}
                  />
                  {errores.telefono && <div className="invalid-feedback">{errores.telefono}</div>}
                </div>

                <div className="col-md-4 mb-3">
                  <label htmlFor="pasaporte" className="form-label">Pasaporte *</label>
                  <input
                    type="text"
                    id="pasaporte"
                    name="pasaporte"
                    className={`form-control ${errores.pasaporte ? 'is-invalid' : ''}`}
                    value={formData.pasaporte}
                    onChange={handleChange}
                  />
                  {errores.pasaporte && <div className="invalid-feedback">{errores.pasaporte}</div>}
                </div>
              </div>

              <hr />
              <h6 className="mb-3">Datos del Vuelo</h6>

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="origen" className="form-label">Origen</label>
                  <select
                    id="origen"
                    name="origen"
                    className="form-select"
                    value={formData.origen}
                    onChange={handleChange}
                  >
                    {aeropuertos.map(a => (
                      <option key={a.codigo} value={a.codigo}>{a.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4 mb-3">
                  <label htmlFor="destino" className="form-label">Destino</label>
                  <select
                    id="destino"
                    name="destino"
                    className="form-select"
                    value={formData.destino}
                    onChange={handleChange}
                  >
                    {aeropuertos.map(a => (
                      <option key={a.codigo} value={a.codigo}>{a.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4 mb-3">
                  <label htmlFor="fechaVuelo" className="form-label">Fecha de Vuelo *</label>
                  <input
                    type="date"
                    id="fechaVuelo"
                    name="fechaVuelo"
                    className={`form-control ${errores.fechaVuelo ? 'is-invalid' : ''}`}
                    value={formData.fechaVuelo}
                    onChange={handleChange}
                  />
                  {errores.fechaVuelo && <div className="invalid-feedback">{errores.fechaVuelo}</div>}
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="moneda" className="form-label">Moneda</label>
                  <select
                    id="moneda"
                    name="moneda"
                    className="form-select"
                    value={formData.moneda}
                    onChange={handleChange}
                  >
                    {monedas.map(m => (
                      <option key={m.codigo} value={m.codigo}>{m.nombre}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="precioBaseUF" className="form-label">
                    Precio Base (UF): {formData.precioBaseUF}
                  </label>
                  <input
                    type="range"
                    id="precioBaseUF"
                    name="precioBaseUF"
                    className="form-range"
                    min="0.05"
                    max="1.0"
                    step="0.05"
                    value={formData.precioBaseUF}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                <button type="button" className="btn btn-secondary" onClick={handleCancelar}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-success">
                  {modoEdicion ? 'Actualizar' : 'Guardar'} Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tabla de Reservas */}
      <div className="card">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">Listado de Reservas</h5>
        </div>
        <div className="card-body">
          {reservas.length === 0 ? (
            <div className="alert alert-info text-center">
              No hay reservas registradas
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Pasajero</th>
                    <th>RUT</th>
                    <th>Vuelo</th>
                    <th>Fecha</th>
                    <th>Precio</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {reservas.map((reserva) => (
                    <tr key={reserva.getId()}>
                      <td>{reserva.getId()}</td>
                      <td>
                        {reserva.getPasajero()?.getNombre()} {reserva.getPasajero()?.getApellido()}
                      </td>
                      <td>{reserva.getPasajero()?.getRut()}</td>
                      <td>
                        {reserva.getVuelo()?.getOrigen()} → {reserva.getVuelo()?.getDestino()}
                      </td>
                      <td>
                        {new Date(reserva.getVuelo()?.getFecha()).toLocaleDateString('es-CL')}
                      </td>
                      <td>
                        {reserva.getMoneda()} ${reserva.getPrecioFinal()?.toLocaleString('es-CL')}
                      </td>
                      <td>
                        <span className={`badge bg-${reserva.getEstado() === 'confirmada' ? 'success' : 'warning'}`}>
                          {reserva.getEstado()}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-warning me-2"
                          onClick={() => handleEditar(reserva)}
                        >
                          Editar
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleEliminar(reserva.getId())}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Reservas;