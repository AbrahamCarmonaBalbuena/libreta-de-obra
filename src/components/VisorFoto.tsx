import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';

interface VisorFotoProps {
  fotoUrl: string | null;
  alCerrar: () => void;
}

interface Punto {
  x: number;
  y: number;
}

const ZOOM_MINIMO = 1;
const ZOOM_MAXIMO = 5;

function distancia(a: Punto, b: Punto) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export default function VisorFoto({ fotoUrl, alCerrar }: VisorFotoProps) {
  const [zoom, setZoom] = useState(ZOOM_MINIMO);
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 });
  const puntos = useRef(new Map<number, Punto>());
  const inicioPinza = useRef<{ distancia: number; zoom: number } | null>(null);
  const inicioArrastre = useRef<{ punto: Punto; x: number; y: number } | null>(null);

  if (!fotoUrl) return null;

  const cambiarZoom = (nuevoZoom: number) => {
    const zoomLimitado = Math.max(ZOOM_MINIMO, Math.min(ZOOM_MAXIMO, nuevoZoom));
    setZoom(zoomLimitado);
    if (zoomLimitado === ZOOM_MINIMO) setDesplazamiento({ x: 0, y: 0 });
  };

  const iniciarInteraccion = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const punto = { x: event.clientX, y: event.clientY };
    puntos.current.set(event.pointerId, punto);

    if (puntos.current.size === 2) {
      const [primero, segundo] = Array.from(puntos.current.values());
      inicioPinza.current = { distancia: distancia(primero, segundo), zoom };
      inicioArrastre.current = null;
    } else if (zoom > ZOOM_MINIMO) {
      inicioArrastre.current = { punto, x: desplazamiento.x, y: desplazamiento.y };
    }
  };

  const moverInteraccion = (event: PointerEvent<HTMLDivElement>) => {
    if (!puntos.current.has(event.pointerId)) return;

    puntos.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (puntos.current.size >= 2 && inicioPinza.current) {
      const [primero, segundo] = Array.from(puntos.current.values());
      const escala = distancia(primero, segundo) / inicioPinza.current.distancia;
      cambiarZoom(inicioPinza.current.zoom * escala);
    } else if (inicioArrastre.current && zoom > ZOOM_MINIMO) {
      setDesplazamiento({
        x: inicioArrastre.current.x + event.clientX - inicioArrastre.current.punto.x,
        y: inicioArrastre.current.y + event.clientY - inicioArrastre.current.punto.y,
      });
    }
  };

  const terminarInteraccion = (event: PointerEvent<HTMLDivElement>) => {
    puntos.current.delete(event.pointerId);
    if (puntos.current.size < 2) inicioPinza.current = null;
    if (puntos.current.size === 0) inicioArrastre.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visor de foto"
      onClick={(event) => {
        if (event.target === event.currentTarget) alCerrar();
      }}
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999,
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        padding: '20px',
      }}
    >
      <div
        onPointerDown={iniciarInteraccion}
        onPointerMove={moverInteraccion}
        onPointerUp={terminarInteraccion}
        onPointerCancel={terminarInteraccion}
        style={{
          width: '100%', height: '100%',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          overflow: 'hidden', touchAction: 'none', cursor: zoom > 1 ? 'grab' : 'zoom-in',
        }}
      >
        <img
          src={fotoUrl}
          alt="Ticket ampliado"
          draggable={false}
          style={{
            maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
            borderRadius: '8px', userSelect: 'none',
            transform: `translate(${desplazamiento.x}px, ${desplazamiento.y}px) scale(${zoom})`,
            transformOrigin: 'center',
          }}
        />
      </div>

      <button
        type="button"
        aria-label="Cerrar foto"
        onClick={alCerrar}
        style={{
          position: 'absolute', top: '20px', right: '20px',
          background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none',
          borderRadius: '50%', width: '40px', height: '40px', fontSize: '20px', cursor: 'pointer',
        }}
      >
        ✕
      </button>

      <div
        aria-label="Controles de zoom"
        style={{
          position: 'absolute', bottom: '24px', left: '50%',
          transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '8px',
          padding: '8px', borderRadius: '24px', background: 'rgba(0,0,0,0.55)',
        }}
      >
        <button type="button" aria-label="Reducir zoom" onClick={() => cambiarZoom(zoom - 0.5)} disabled={zoom <= ZOOM_MINIMO}
          style={estiloBotonZoom(zoom <= ZOOM_MINIMO)}>−</button>
        <span style={{ color: 'white', minWidth: '48px', textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Ampliar zoom" onClick={() => cambiarZoom(zoom + 0.5)} disabled={zoom >= ZOOM_MAXIMO}
          style={estiloBotonZoom(zoom >= ZOOM_MAXIMO)}>+</button>
        <button type="button" aria-label="Restablecer zoom" onClick={() => cambiarZoom(ZOOM_MINIMO)}
          style={{ ...estiloBotonZoom(false), width: 'auto', padding: '0 12px', fontSize: '14px' }}>Restablecer</button>
      </div>
    </div>
  );
}

function estiloBotonZoom(deshabilitado: boolean): CSSProperties {
  return {
    width: '40px', height: '40px', border: 'none', borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)', color: deshabilitado ? '#888' : 'white',
    fontSize: '24px', cursor: deshabilitado ? 'default' : 'pointer',
  };
}
