import type { OrderReceipt } from "@/types/store";

function formatPdfINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `INR ${safe.toLocaleString("en-IN")}`;
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function truncateText(text: string, maxLen: number): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 3)}...` : text;
}

/**
 * Generates a clean, standards-compliant A4 PDF receipt Blob with zero external dependencies.
 */
export function generateReceiptPdfBlob(order: OrderReceipt): Blob {
  const commands: string[] = [];
  const left = 48;
  const right = 547;
  let y = 780;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size = 10,
    bold = false,
    color = "0.18 0.18 0.18"
  ) => {
    const font = bold ? "/F2" : "/F1";
    commands.push(
      `BT ${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(text)}) Tj ET`
    );
  };

  const drawLine = (yPos: number, color = "0.85 0.85 0.85", width = 0.75) => {
    commands.push(`${color} RG ${width} w ${left} ${yPos} m ${right} ${yPos} l S`);
  };

  // Top Header
  drawText("quickeee", left, y, 22, true, "0.89 0.22 0.27");
  drawText("ORDER RECEIPT", right - 105, y + 4, 11, true, "0.18 0.18 0.18");
  y -= 16;
  drawText("Smart Tech & Everyday Essentials", left, y, 9, false, "0.45 0.45 0.45");
  drawText(`Order ID: ${order.orderId}`, right - 125, y, 9, true, "0.18 0.18 0.18");
  y -= 14;
  drawLine(y, "0.89 0.22 0.27", 1.5);
  y -= 24;

  // Order Metadata Grid
  drawText("ORDER DETAILS", left, y, 9, true, "0.45 0.45 0.45");
  drawText("DELIVERY ADDRESS", 310, y, 9, true, "0.45 0.45 0.45");
  y -= 16;

  drawText(`Date & Time: ${order.paidAt}`, left, y, 9.5);
  drawText(`${order.address.fullName} (${order.address.label})`, 310, y, 9.5, true);
  y -= 14;

  drawText(`Payment: ${truncateText(order.paymentMethodLabel, 38)}`, left, y, 9.5);
  drawText(truncateText(order.address.line1, 42), 310, y, 9.5);
  y -= 14;

  drawText(`Est. Delivery: ${order.estimatedDelivery}`, left, y, 9.5);
  drawText(
    `${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
    310,
    y,
    9.5
  );
  y -= 14;

  if (order.transactionId) {
    drawText(`Transaction ID: ${order.transactionId}`, left, y, 9.5);
  }
  drawText(`Phone: ${order.address.phone}`, 310, y, 9.5);
  y -= 20;

  drawLine(y);
  y -= 20;

  // Items Table Header
  drawText("ITEM", left, y, 9, true, "0.45 0.45 0.45");
  drawText("VARIANT", 290, y, 9, true, "0.45 0.45 0.45");
  drawText("QTY", 415, y, 9, true, "0.45 0.45 0.45");
  drawText("AMOUNT", 485, y, 9, true, "0.45 0.45 0.45");
  y -= 10;
  drawLine(y);
  y -= 16;

  for (const item of order.items) {
    if (y < 140) break;
    drawText(truncateText(`${item.brand} ${item.name}`, 36), left, y, 9.5, true);
    drawText(truncateText(item.variantLabel, 20), 290, y, 9.5);
    drawText(String(item.quantity), 422, y, 9.5);
    drawText(formatPdfINR(item.unitPrice * item.quantity), 485, y, 9.5, true);
    y -= 18;
  }

  y -= 6;
  drawLine(y);
  y -= 20;

  // Price Breakdown
  const summaryX = 320;
  const valX = 485;

  drawText("Total MRP", summaryX, y, 9.5, false, "0.45 0.45 0.45");
  drawText(formatPdfINR(order.totals.totalMrp), valX, y, 9.5);
  y -= 15;

  drawText("Product Discount", summaryX, y, 9.5, false, "0.45 0.45 0.45");
  drawText(`-${formatPdfINR(order.totals.productDiscount)}`, valX, y, 9.5);
  y -= 15;

  if (order.totals.couponDiscount > 0) {
    const label = order.appliedCouponCode
      ? `Coupon (${order.appliedCouponCode})`
      : "Coupon Discount";
    drawText(label, summaryX, y, 9.5, false, "0.45 0.45 0.45");
    drawText(`-${formatPdfINR(order.totals.couponDiscount)}`, valX, y, 9.5);
    y -= 15;
  }

  drawText("Delivery Fee", summaryX, y, 9.5, false, "0.45 0.45 0.45");
  drawText(
    order.totals.deliveryFee === 0 ? "FREE" : formatPdfINR(order.totals.deliveryFee),
    valX,
    y,
    9.5
  );
  y -= 12;

  drawLine(y, "0.18 0.18 0.18", 1);
  y -= 18;

  drawText("TOTAL PAID", summaryX, y, 11, true, "0.18 0.18 0.18");
  drawText(formatPdfINR(order.amountPaid), valX, y, 11, true, "0.89 0.22 0.27");

  // Footer
  drawLine(72);
  drawText(
    "Thank you for shopping with Quickeee! This is a computer-generated order receipt.",
    left,
    54,
    8.5,
    false,
    "0.50 0.50 0.50"
  );

  const stream = commands.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}
