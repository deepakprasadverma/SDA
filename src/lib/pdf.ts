import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { BRAND_CONFIG } from "@/config/brand";

export interface CertificatePdfInput {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  durationText: string;
  issueDate: Date;
  grade: string;
  isDemo?: boolean;
}

export async function generateCertificatePdf(
  input: CertificatePdfInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  // Landscape A4
  const page = doc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontSerif = await doc.embedFont(StandardFonts.TimesRomanBoldItalic);

  // Outer blue border & inner accent frame
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: rgb(0.11, 0.31, 0.85),
    borderWidth: 4,
    color: rgb(0.985, 0.99, 1),
  });

  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: rgb(0.75, 0.86, 0.99),
    borderWidth: 1.5,
  });

  // Top header band
  page.drawRectangle({
    x: 34,
    y: height - 114,
    width: width - 68,
    height: 80,
    color: rgb(0.11, 0.31, 0.85),
  });

  page.drawText(BRAND_CONFIG.name.toUpperCase(), {
    x: 64,
    y: height - 74,
    size: 20,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText("VERIFIED INTERNSHIP & TRAINING CERTIFICATE", {
    x: 64,
    y: height - 96,
    size: 10,
    font: fontRegular,
    color: rgb(0.86, 0.92, 1),
  });

  if (input.isDemo) {
    page.drawText("SAMPLE / DEMO", {
      x: width - 190,
      y: height - 80,
      size: 13,
      font: fontBold,
      color: rgb(1, 0.92, 0.6),
    });
  }

  // Body
  page.drawText("CERTIFICATE OF COMPLETION", {
    x: 64,
    y: height - 165,
    size: 26,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
  });

  page.drawText("This certifies that", {
    x: 64,
    y: height - 205,
    size: 13,
    font: fontRegular,
    color: rgb(0.28, 0.33, 0.41),
  });

  page.drawText(input.studentName, {
    x: 64,
    y: height - 248,
    size: 30,
    font: fontSerif,
    color: rgb(0.11, 0.31, 0.85),
  });

  page.drawText(
    "has successfully completed the practical training, assessments, and capstone project for",
    {
      x: 64,
      y: height - 285,
      size: 12.5,
      font: fontRegular,
      color: rgb(0.28, 0.33, 0.41),
    }
  );

  page.drawText(input.courseTitle, {
    x: 64,
    y: height - 320,
    size: 18,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
    maxWidth: width - 250,
  });

  const formattedDate = input.issueDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  page.drawText(`Duration: ${input.durationText}`, {
    x: 64,
    y: height - 365,
    size: 12,
    font: fontRegular,
    color: rgb(0.2, 0.25, 0.33),
  });

  page.drawText(`Grade Achieved: ${input.grade}`, {
    x: 280,
    y: height - 365,
    size: 12,
    font: fontBold,
    color: rgb(0.08, 0.45, 0.25),
  });

  page.drawText(`Issue Date: ${formattedDate}`, {
    x: 64,
    y: height - 390,
    size: 12,
    font: fontRegular,
    color: rgb(0.2, 0.25, 0.33),
  });

  page.drawText(`Certificate ID: ${input.certificateCode}`, {
    x: 280,
    y: height - 390,
    size: 12,
    font: fontBold,
    color: rgb(0.11, 0.31, 0.85),
  });

  // Verification QR code
  const verifyUrl = `${BRAND_CONFIG.siteUrl}/verify-certificate?code=${encodeURIComponent(
    input.certificateCode
  )}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 160, margin: 1 });
  const qrBase64 = qrDataUrl.split(",")[1];
  const qrImage = await doc.embedPng(Buffer.from(qrBase64, "base64"));

  page.drawImage(qrImage, {
    x: width - 175,
    y: 95,
    width: 110,
    height: 110,
  });

  page.drawText("Scan to verify authenticity", {
    x: width - 182,
    y: 78,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.39, 0.45, 0.55),
  });

  // Signature block
  page.drawLine({
    start: { x: 64, y: 110 },
    end: { x: 250, y: 110 },
    thickness: 1,
    color: rgb(0.58, 0.64, 0.72),
  });
  page.drawText("Program Director", {
    x: 64,
    y: 94,
    size: 11,
    font: fontBold,
    color: rgb(0.12, 0.16, 0.23),
  });
  page.drawText(BRAND_CONFIG.name, {
    x: 64,
    y: 79,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.39, 0.45, 0.55),
  });

  page.drawText(`Verify online: ${verifyUrl}`, {
    x: 64,
    y: 48,
    size: 8.5,
    font: fontRegular,
    color: rgb(0.39, 0.45, 0.55),
  });

  return doc.save();
}

export interface InvoicePdfInput {
  invoiceNumber: string;
  orderNumber: string;
  date: Date;
  billingName: string;
  billingEmail: string;
  billingPhone?: string | null;
  billingState?: string | null;
  billingGstin?: string | null;
  items: { title: string; price: number }[];
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  totalAmount: number;
  paymentGateway: string;
  gatewayPaymentId?: string | null;
}

export async function generateInvoicePdf(input: InvoicePdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({
    x: 0,
    y: height - 100,
    width,
    height: 100,
    color: rgb(0.11, 0.31, 0.85),
  });

  page.drawText("TAX INVOICE", {
    x: 44,
    y: height - 52,
    size: 22,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText(`${BRAND_CONFIG.name} • GSTIN: ${BRAND_CONFIG.companyGstin}`, {
    x: 44,
    y: height - 76,
    size: 10,
    font: fontRegular,
    color: rgb(0.86, 0.92, 1),
  });

  let y = height - 135;
  page.drawText(`Invoice No: ${input.invoiceNumber}`, { x: 44, y, size: 11, font: fontBold });
  page.drawText(`Order No: ${input.orderNumber}`, { x: 330, y, size: 11, font: fontRegular });
  y -= 18;
  page.drawText(`Date: ${input.date.toLocaleDateString("en-IN")}`, { x: 44, y, size: 10, font: fontRegular });
  page.drawText(`Payment Mode: ${input.paymentGateway}`, { x: 330, y, size: 10, font: fontRegular });
  if (input.gatewayPaymentId) {
    y -= 16;
    page.drawText(`Payment Ref: ${input.gatewayPaymentId}`, { x: 330, y, size: 9, font: fontRegular });
  }

  y -= 32;
  page.drawText("Billed To:", { x: 44, y, size: 11, font: fontBold });
  y -= 16;
  page.drawText(input.billingName, { x: 44, y, size: 10.5, font: fontRegular });
  y -= 15;
  page.drawText(input.billingEmail, { x: 44, y, size: 10, font: fontRegular });
  if (input.billingPhone) {
    y -= 15;
    page.drawText(`Phone: ${input.billingPhone}`, { x: 44, y, size: 10, font: fontRegular });
  }
  if (input.billingState) {
    y -= 15;
    page.drawText(`State: ${input.billingState}`, { x: 44, y, size: 10, font: fontRegular });
  }
  if (input.billingGstin) {
    y -= 15;
    page.drawText(`Customer GSTIN: ${input.billingGstin}`, { x: 44, y, size: 10, font: fontRegular });
  }

  y -= 34;
  page.drawRectangle({ x: 44, y: y - 6, width: width - 88, height: 24, color: rgb(0.94, 0.96, 1) });
  page.drawText("Program / Course", { x: 52, y: y + 2, size: 10, font: fontBold });
  page.drawText("Amount (INR)", { x: width - 135, y: y + 2, size: 10, font: fontBold });
  y -= 26;

  for (const item of input.items) {
    page.drawText(item.title, { x: 52, y, size: 10, font: fontRegular, maxWidth: width - 210 });
    page.drawText(`Rs. ${item.price.toLocaleString("en-IN")}`, { x: width - 135, y, size: 10, font: fontRegular });
    y -= 22;
  }

  y -= 10;
  page.drawLine({ start: { x: 44, y }, end: { x: width - 44, y }, thickness: 1, color: rgb(0.82, 0.85, 0.9) });
  y -= 22;
  page.drawText("Subtotal:", { x: width - 230, y, size: 10, font: fontRegular });
  page.drawText(`Rs. ${input.subtotal.toLocaleString("en-IN")}`, { x: width - 135, y, size: 10, font: fontRegular });

  if (input.discountAmount > 0) {
    y -= 18;
    page.drawText("Discount:", { x: width - 230, y, size: 10, font: fontRegular });
    page.drawText(`- Rs. ${input.discountAmount.toLocaleString("en-IN")}`, { x: width - 135, y, size: 10, font: fontRegular });
  }

  y -= 18;
  page.drawText(`GST (${BRAND_CONFIG.gstRatePercent}%):`, { x: width - 230, y, size: 10, font: fontRegular });
  page.drawText(`Rs. ${input.gstAmount.toLocaleString("en-IN")}`, { x: width - 135, y, size: 10, font: fontRegular });

  y -= 24;
  page.drawText("Total Paid:", { x: width - 230, y, size: 12, font: fontBold, color: rgb(0.11, 0.31, 0.85) });
  page.drawText(`Rs. ${input.totalAmount.toLocaleString("en-IN")}`, { x: width - 135, y, size: 12, font: fontBold, color: rgb(0.11, 0.31, 0.85) });

  page.drawText(
    `Thank you for learning with ${BRAND_CONFIG.name}. This is a computer-generated GST invoice.`,
    { x: 44, y: 50, size: 9, font: fontRegular, color: rgb(0.45, 0.5, 0.58) }
  );

  return doc.save();
}
