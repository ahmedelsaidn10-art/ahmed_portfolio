"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

export type CertificateInfo = {
  title: string;
  organization: string;
  description: string;
  type: string;
  image?: string;
  date?: string;
};

/* The certificate lightbox. Native <dialog>, so focus trapping, escape and the backdrop come from the
   browser and no dependency is needed. */
export function CertificateLightbox({ certificate, onClose, labels }: { certificate: CertificateInfo | null; onClose: () => void; labels: { brand: string; holder: string; close: string; note: string; imageAlt: string } }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (certificate && !dialog.open) dialog.showModal();
    if (!certificate && dialog.open) dialog.close();
  }, [certificate]);

  return (
    <dialog ref={ref} className="certificate-dialog" aria-label={certificate?.title ?? labels.brand} onClose={onClose} onClick={(event) => { if (event.target === ref.current) onClose(); }}>
      {certificate ? (
        <div className="certificate-sheet">
          <button type="button" className="certificate-close" onClick={onClose} aria-label={labels.close}>×</button>
          {certificate.image ? (
            <figure className="certificate-figure">
              <Image src={certificate.image} alt={labels.imageAlt} width={1600} height={1200} sizes="(max-width: 1000px) 100vw, 1000px" />
              <figcaption>
                <span className="certificate-figure-title">{certificate.title}</span>
                {certificate.date ? <span className="certificate-figure-date">{certificate.date}</span> : null}
              </figcaption>
            </figure>
          ) : (
            <div className="certificate-paper">
              <span className="certificate-preview-brand">{labels.brand}</span>
              <h2>{certificate.title}</h2>
              <p className="certificate-org">{certificate.organization}</p>
              <span className="certificate-divider" aria-hidden="true" />
              <p className="certificate-holder">{labels.holder}</p>
              <p className="certificate-note">{certificate.description || labels.note}</p>
              <p className="certificate-date">{certificate.type}</p>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
