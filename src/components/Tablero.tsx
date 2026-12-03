// src/components/Tablero.tsx
import { useState } from 'react';
import VisorFoto from './VisorFoto';
interface TableroProps {
  nombreObra: string;  
  presupuesto: number;
  gastado: number;
  historial: any[];
  alRegistrarClick: () => void;
  alEliminarGasto: (id: string) => void; // <-- NUEVA PROP
}

export default function Tablero({ nombreObra, presupuesto, gastado, historial, alRegistrarClick, alEliminarGasto }: TableroProps) {
  const [fotoSeleccionada, setFotoSeleccionada] = useState<string | null>(null); // <-- Estado para el visor

  const restante = presupuesto - gastado;
  const porcentajeGastado = presupuesto > 0 ? (gastado / presupuesto) * 100 : 0;

  const formatearDinero = (cantidad: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(cantidad);
  };

  const enviarWhatsApp = () => {
    const texto = `*Reporte de Obra: ${nombreObra}*%0A%0A` +
                  `💰 Presupuesto: ${formatearDinero(presupuesto)}%0A` +
                  `💸 Gastado: ${formatearDinero(gastado)}%0A` +
                  `✅ Restante: ${formatearDinero(restante)}%0A%0A` +
                  `_Enviado desde Libreta de Obra_`;
    window.open(`https://wa.me/?text=${texto}`, '_blank');
  };

  return (
    <>
      {/* INYECTAMOS EL VISOR DE FOTOS */}
      <VisorFoto fotoUrl={fotoSeleccionada} alCerrar={() => setFotoSeleccionada(null)} />

      <h2>{nombreObra}</h2>
      
      <div style={{ width: '100%', backgroundColor: '#333333', height: '20px', borderRadius: '10px', marginBottom: '20px' }}>
        <div style={{ width: `${Math.min(porcentajeGastado, 100)}%`, backgroundColor: porcentajeGastado > 90 ? '#f44336' : '#4caf50', height: '100%', borderRadius: '10px' }}></div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', textAlign: 'center', marginBottom: '30px' }}>
        <div>
          <p style={{ margin: 0, fontSize: '12px', color: '#aaaaaa' }}>Presupuesto</p>
          <strong style={{ fontSize: '18px' }}>{formatearDinero(presupuesto)}</strong>
        </div>
        <div>
          <p style={{ margin: 0, fontSize: '12px', color: '#aaaaaa' }}>Gastado</p>
          <strong style={{ fontSize: '18px', color: '#f44336' }}>{formatearDinero(gastado)}</strong>
        </div>
        <div>
          <p style={{ margin: 0, fontSize: '12px', color: '#aaaaaa' }}>Restante</p>
          <strong style={{ fontSize: '18px', color: restante < 0 ? '#f44336' : '#4caf50' }}>
            {formatearDinero(restante)}
          </strong>
        </div>
      </div>

      <button onClick={alRegistrarClick} style={{ width: '100%', padding: '15px', fontSize: '18px', backgroundColor: '#2196f3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginBottom: '30px' }}>
        Registrar gasto
      </button>

      <button onClick={enviarWhatsApp} style={{ width: '100%', padding: '15px', fontSize: '18px', backgroundColor: '#25D366', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginBottom: '30px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
        <span>💬</span> Enviar reporte por WhatsApp
      </button>

      <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '10px' }}>Últimos gastos</h3>
      
      {historial.length === 0 ? (
        <p style={{ color: '#aaaaaa', textAlign: 'center' }}>Aún no hay gastos registrados.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {historial.map((gasto) => (
            <div key={gasto.id} style={{ backgroundColor: '#222', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '16px' }}>{formatearDinero(gasto.monto)}</strong>
                <p style={{ margin: 0, fontSize: '12px', color: '#aaaaaa' }}>
                  {gasto.categoria} • {gasto.fecha}
                </p>
              </div>

              {/* BOTÓN PARA ELIMINAR GASTO */}
              <button onClick={() => alEliminarGasto(gasto.id)} style={{ background: 'none', border: 'none', color: '#f44336', cursor: 'pointer', fontSize: '18px', marginRight: '15px' }} title="Eliminar Gasto">
                🗑️
              </button>

              {/* IMAGEN CON CLIC PARA ABRIR VISOR */}
              {gasto.foto && (
                <img 
                  src={gasto.foto} 
                  alt="Ticket" 
                  onClick={() => setFotoSeleccionada(gasto.foto)}
                  style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer' }} 
                />
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}