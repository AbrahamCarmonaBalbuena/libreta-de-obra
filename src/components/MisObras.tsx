// src/components/MisObras.tsx
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

interface Proyecto {
  id: string;
  nombre: string;
  presupuesto_total: number;
  estado: string;
}

interface MisObrasProps {
  alSeleccionarObra: (proyecto: Proyecto) => void;
  alCrearNueva: () => void;
}

export default function MisObras({ alSeleccionarObra, alCrearNueva }: MisObrasProps) {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarProyectos = async () => {
    const { data, error } = await supabase
      .from('proyectos')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && !error) setProyectos(data);
    setCargando(false);
  };

  useEffect(() => {
    cargarProyectos();
  }, []);

  const cambiarEstado = async (id: string, nuevoEstado: string) => {
      if (nuevoEstado === 'terminado') {
    const confirmar = window.confirm(
      '¿Marcar esta obra como terminada? Podrás volver a activarla si lo necesitas.');
    if (!confirmar) return;
  }
    const { error } = await supabase.from('proyectos').update({ estado: nuevoEstado }).eq('id', id);    
    if (!error) cargarProyectos(); // Recargamos la lista si todo sale bien
  };

  const eliminarProyecto = async (id: string) => {
    if(window.confirm("¿Seguro que quieres eliminar esta obra? Se borrarán todos sus gastos permanentemente.")) {
      const { error } = await supabase.from('proyectos').delete().eq('id', id);
      if (!error) cargarProyectos();
    }
  };

  const formatearDinero = (cantidad: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(cantidad);
  };

  if (cargando) return <p style={{ textAlign: 'center', marginTop: '50px', color: '#aaa' }}>Cargando tus obras...</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>
      <h1 style={{ fontSize: '28px', marginBottom: '20px' }}>Mis Obras</h1>
      
      <button onClick={alCrearNueva} style={{ width: '100%', padding: '15px', fontSize: '16px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginBottom: '30px' }}>
        + Crear Nueva Obra
      </button>

      {proyectos.length === 0 ? (
        <p style={{ color: '#aaaaaa', textAlign: 'center' }}>Aún no tienes obras registradas.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {proyectos.map((proyecto) => (
            <div key={proyecto.id} style={{ backgroundColor: '#222', padding: '20px', borderRadius: '8px', borderLeft: proyecto.estado === 'activo' ? '4px solid #4caf50' : proyecto.estado === 'pausado' ? '4px solid #ff9800' : '4px solid #f44336' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div onClick={() => alSeleccionarObra(proyecto)} style={{ cursor: 'pointer', flex: 1 }}>
                  <strong style={{ fontSize: '18px', color: '#2196f3' }}>{proyecto.nombre}</strong>
                  <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#aaa' }}>
                    Presupuesto: {formatearDinero(proyecto.presupuesto_total)}
                  </p>
                </div>
                
                <button onClick={() => eliminarProyecto(proyecto.id)} style={{ background: 'none', border: 'none', color: '#f44336', cursor: 'pointer', fontSize: '20px' }} title="Eliminar Obra">
                  🗑️
                </button>
              </div>

              {/* Selector de Estado */}
              <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                <button onClick={() => cambiarEstado(proyecto.id, 'activo')} style={{ flex: 1, padding: '5px', fontSize: '12px', backgroundColor: proyecto.estado === 'activo' ? '#4caf50' : '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Activo</button>
                <button onClick={() => cambiarEstado(proyecto.id, 'pausado')} style={{ flex: 1, padding: '5px', fontSize: '12px', backgroundColor: proyecto.estado === 'pausado' ? '#ff9800' : '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Pausado</button>
                <button onClick={() => cambiarEstado(proyecto.id, 'terminado')} style={{ flex: 1, padding: '5px', fontSize: '12px', backgroundColor: proyecto.estado === 'terminado' ? '#f44336' : '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Terminado</button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}