import { useEffect, useRef } from "react";
import QRCodeLib from "qrcode";

export default function QRCode({ data, size = 200 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !data) return;

    // Parse the pipe-separated data into readable text for the QR
    // Format: ISSUE|userId|bookId|bookTitle|reservationId|dueDate
    //      or RETURN|userId|bookId|bookTitle|reservationId
    let qrText = data;
    try {
      const parts = data.split("|");
      if (parts[0] === "ISSUE") {
        qrText = [
          "=== LIBRARY BOOK ISSUE ===",
          `Action    : ISSUE`,
          `Book      : ${parts[3]}`,
          `User ID   : ${parts[1]}`,
          `Book ID   : ${parts[2]}`,
          `Receipt ID: ${parts[4]}`,
          `Due Date  : ${parts[5]}`,
          "==========================",
          "Show this QR at the library counter."
        ].join("\n");
      } else if (parts[0] === "RETURN") {
        qrText = [
          "=== LIBRARY BOOK RETURN ===",
          `Action    : RETURN`,
          `Book      : ${parts[3]}`,
          `User ID   : ${parts[1]}`,
          `Book ID   : ${parts[2]}`,
          `Receipt ID: ${parts[4]}`,
          "===========================",
          "Show this QR at the library counter."
        ].join("\n");
      }
    } catch (_) {
      qrText = data;
    }

    QRCodeLib.toCanvas(canvasRef.current, qrText, {
      width: size,
      margin: 2,
      color: {
        dark: "#0F6E56",
        light: "#ffffff"
      },
      errorCorrectionLevel: "H"   // High — survives damage/blur when scanning
    });
  }, [data, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ borderRadius: 8, display: "block" }}
    />
  );
}
