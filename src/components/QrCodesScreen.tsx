import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { qrUrlFor } from '../api';
import { CAMPUS_PLACES } from '../data/initialData';
import { TopBackHeader } from './TopBackHeader';

interface QrCodesScreenProps {
  onBack: () => void;
}

/**
 * Hoja imprimible con el código QR de cada punto del campus.
 * Es lo que se pega físicamente en cada lugar para las pruebas.
 */
export function QrCodesScreen({ onBack }: QrCodesScreenProps) {
  const [images, setImages] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      CAMPUS_PLACES.map(async (p) => [
        p.id,
        await QRCode.toDataURL(qrUrlFor(p), { width: 360, margin: 1, color: { dark: '#1F3A5F' } }),
      ])
    ).then((pairs) => {
      if (!cancelled) setImages(Object.fromEntries(pairs));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low">
      <div className="print-sheet w-full max-w-[960px] mx-auto bg-light-surface min-h-screen shadow-xl flex flex-col">
        <div className="no-print">
          <TopBackHeader variant="leer" badgeIcon="qr_code_2" badgeLabel="Códigos QR del campus" onBack={onBack} />
        </div>

        <main className="px-page-margin py-5 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 max-w-prose">
              <h1 className="font-headline text-headline-lg text-light-on-surface">Códigos QR de TailsUlima</h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Imprime esta hoja y pega cada código en su lugar. Al escanearlo (con la app o con la cámara del
                celular) se abren las historias que empiezan en ese punto.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print min-h-[48px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center gap-gutter-sm shadow-sm hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                print
              </span>
              <span>Imprimir</span>
            </button>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {CAMPUS_PLACES.map((place) => (
              <li
                key={place.id}
                className="qr-card flex flex-col items-center text-center gap-2 p-gutter-md rounded-md border border-light-outline-variant bg-light-surface"
              >
                <span className="inline-flex items-center gap-1.5 text-light-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {place.icon}
                  </span>
                  <span className="font-headline text-headline-sm">{place.name}</span>
                </span>
                {images[place.id] ? (
                  <img
                    src={images[place.id]}
                    alt={`Código QR de ${place.name}`}
                    className="w-full max-w-[200px] aspect-square"
                  />
                ) : (
                  <div className="w-full max-w-[200px] aspect-square bg-light-surface-container rounded-sm" />
                )}
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {place.qrCode}
                </span>
                <span className="font-body text-[13px] leading-snug text-light-outline">Pegar en: {place.hint}</span>
              </li>
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
