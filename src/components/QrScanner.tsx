import jsQR from 'jsqr';
import { useCallback, useEffect, useRef, useState } from 'react';

interface QrScannerProps {
  /** Se llama una sola vez con el texto del primer QR detectado. */
  onDetected: (payload: string) => void;
  /** Pausa la lectura (p. ej. mientras se consulta el backend). */
  paused?: boolean;
}

type CameraState = 'starting' | 'running' | 'denied' | 'unavailable';

/**
 * Lector de QR con la cámara del dispositivo.
 * Usa jsQR sobre los cuadros del video (funciona en Chrome, Safari y Firefox).
 * Si no hay cámara o se niega el permiso, permite leer el QR desde una foto.
 */
export function QrScanner({ onDetected, paused = false }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const pausedRef = useRef(paused);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cameraState, setCameraState] = useState<CameraState>('starting');
  const [fileError, setFileError] = useState<string | null>(null);

  pausedRef.current = paused;
  // Guardamos el callback en una ref para no reiniciar la cámara si cambia.
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const decodeFrom = useCallback(
    (source: CanvasImageSource, width: number, height: number): string | null => {
      const canvas = canvasRef.current;
      if (!canvas || !width || !height) return null;
      // Reducimos la imagen para que la lectura sea rápida en celulares.
      const scale = Math.min(1, 720 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
      return result?.data?.trim() || null;
    },
    []
  );

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const tick = () => {
      const video = videoRef.current;
      if (!cancelled && video && video.readyState >= 2 && !pausedRef.current) {
        const payload = decodeFrom(video, video.videoWidth, video.videoHeight);
        if (payload) {
          pausedRef.current = true;
          onDetectedRef.current(payload);
        }
      }
      if (!cancelled) rafRef.current = requestAnimationFrame(tick);
    };

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState('unavailable');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
        setCameraState('running');
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (cancelled) return;
        const name = (err as DOMException)?.name;
        setCameraState(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable');
      }
    }

    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [decodeFrom, stopCamera]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    try {
      const bitmap = await createImageBitmap(file);
      const payload = decodeFrom(bitmap, bitmap.width, bitmap.height);
      bitmap.close();
      if (payload) onDetected(payload);
      else setFileError('No encontramos un código QR en esa imagen. Prueba con una foto más cercana y nítida.');
    } catch {
      setFileError('No pudimos abrir esa imagen.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const showVideo = cameraState === 'running' || cameraState === 'starting';

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div className="relative w-full aspect-square max-h-[340px] mx-auto rounded-lg overflow-hidden bg-light-on-surface">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${showVideo ? '' : 'hidden'}`}
          aria-label="Vista de la cámara para escanear el código QR"
        />

        {showVideo && (
          <>
            {/* Marco de enfoque */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="relative w-[62%] aspect-square">
                {['top-0 left-0 border-t-4 border-l-4 rounded-tl-lg', 'top-0 right-0 border-t-4 border-r-4 rounded-tr-lg', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-lg', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-lg'].map((c) => (
                  <span key={c} className={`absolute w-10 h-10 border-accent ${c}`} />
                ))}
                {!paused && cameraState === 'running' && (
                  <span className="absolute left-2 right-2 h-0.5 bg-accent/80 shadow-[0_0_12px_2px] shadow-accent/60 animate-qr-scan" />
                )}
              </div>
            </div>
            <div className="absolute bottom-3 inset-x-3 text-center">
              <span className="inline-block px-3 py-1.5 rounded-full bg-black/55 text-white font-label text-label-sm">
                {cameraState === 'starting'
                  ? 'Activando la cámara…'
                  : paused
                  ? 'Código detectado, buscando historias…'
                  : 'Apunta al código QR del lugar'}
              </span>
            </div>
          </>
        )}

        {!showVideo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-light-surface-container">
            <span className="material-symbols-outlined text-[44px] text-light-outline" aria-hidden="true">
              {cameraState === 'denied' ? 'no_photography' : 'videocam_off'}
            </span>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {cameraState === 'denied'
                ? 'No diste permiso para usar la cámara. Puedes activarlo en la configuración del navegador o subir una foto del código.'
                : 'Este dispositivo no tiene cámara disponible. Sube una foto del código QR para leerlo.'}
            </p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="min-h-[48px] w-full px-4 py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low transition-colors duration-state-change"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          image
        </span>
        <span>Leer QR desde una foto</span>
      </button>
      {fileError && (
        <p role="alert" className="font-body text-body-md text-error text-center text-pretty">
          {fileError}
        </p>
      )}
    </div>
  );
}
