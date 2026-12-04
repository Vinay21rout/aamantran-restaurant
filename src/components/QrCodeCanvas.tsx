"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";

interface QrCodeCanvasProps {
  value: string;
  tableId: string;
  size?: number;
  showDownload?: boolean;
}

export function QrCodeCanvas({
  value,
  tableId,
  size = 180,
  showDownload = false,
}: QrCodeCanvasProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: "#1C1917",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => {
        console.error("QR generation failed:", err);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="overflow-hidden rounded-xl border border-[#EFE7DA] bg-white p-2.5 shadow-sm">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={`QR Code for ${tableId}`}
            width={size}
            height={size}
            className="block rounded-md"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="flex items-center justify-center rounded-md bg-[#F7F1E8] text-xs text-[#78716C]"
          >
            Generating QR…
          </div>
        )}
      </div>

      {showDownload && dataUrl && (
        <a
          href={dataUrl}
          download={`aamantran-${tableId.toLowerCase()}-qr.png`}
          className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#E7DEC8] bg-white px-3 py-1 text-[11px] font-semibold text-[#1C1917] transition hover:border-[#F97316] hover:text-[#EA580C]"
        >
          <Download className="h-3 w-3" />
          Download PNG
        </a>
      )}
    </div>
  );
}
