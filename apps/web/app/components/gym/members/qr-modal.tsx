"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Download } from "lucide-react";
import QRCode from "react-qr-code";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberId: string;
  memberName: string;
}

export function QrModal({
  isOpen,
  onClose,
  memberId,
  memberName,
}: QrModalProps) {
  if (!isOpen) return null;

  const handleDownload = () => {
    // Find the SVG element within the QR code container
    const qrContainer = document.querySelector("#qr-code-container");
    if (!qrContainer) return;
    
    const svg = qrContainer.querySelector("svg") as SVGElement;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      
      canvas.toBlob((blob) => {
        if (!blob) return;
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `qr-code-${memberId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-md bg-zinc-900 border-zinc-800/50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="border-b border-zinc-800/50 pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-white font-mono uppercase tracking-wider text-lg">
              Acceso de {memberName}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-zinc-800 rounded-full h-8 w-8"
            >
              <X className="h-4 w-4 text-zinc-400" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6 pb-6">
          <div className="flex flex-col items-center space-y-6">
            {/* QR Code Container */}
            <div id="qr-code-container" className="bg-white p-4 rounded-lg shadow-lg">
              <QRCode
                value={memberId}
                size={200}
                level="H"
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>

            {/* Member ID Display */}
            <div className="text-center space-y-2">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">
                ID de Acceso
              </p>
              <p className="text-white font-mono text-sm break-all px-4">
                {memberId}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 w-full pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 border-zinc-800 text-zinc-300 hover:bg-zinc-800 uppercase text-xs font-bold"
              >
                Cerrar
              </Button>
              <Button
                type="button"
                onClick={handleDownload}
                className="flex-1 bg-[#ccff00] hover:bg-[#ccff00]/90 text-black uppercase text-xs font-bold flex items-center justify-center gap-2"
              >
                <Download className="h-4 w-4" />
                Descargar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
