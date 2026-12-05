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

export interface OfferLetterPdfInput {
  offerLetterCode: string;
  studentName: string;
  college?: string | null;
  branch?: string | null;
  courseTitle: string;
  durationMonths: number;
  totalHours: number;
  enrolledAt: Date;
}

export async function generateOfferLetterPdf(
  input: OfferLetterPdfInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  // Header band
  page.drawRectangle({
    x: 0,
    y: height - 110,
    width,
    height: 110,
    color: rgb(0.07, 0.09, 0.14),
  });
  page.drawRectangle({
    x: 0,
    y: height - 114,
    width,
    height: 4,
    color: rgb(0.15, 0.39, 0.92),
  });

  page.drawText(BRAND_CONFIG.name.toUpperCase(), {
    x: 44,
    y: height - 48,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    "HQ: Near Vinoba Bhave University, Hazaribag - 825301, Jharkhand, India",
    {
      x: 44,
      y: height - 68,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.75, 0.82, 0.95),
    }
  );
  page.drawText(`Email: ${BRAND_CONFIG.supportEmail} | Web: ${BRAND_CONFIG.siteUrl}`, {
    x: 44,
    y: height - 84,
    size: 9,
    font: fontRegular,
    color: rgb(0.65, 0.72, 0.85),
  });

  let y = height - 155;
  page.drawText("INTERNSHIP OFFER LETTER", {
    x: 44,
    y,
    size: 18,
    font: fontBold,
    color: rgb(0.11, 0.31, 0.85),
  });

  y -= 24;
  page.drawText(`Offer Reference ID: ${input.offerLetterCode}`, {
    x: 44,
    y,
    size: 10,
    font: fontBold,
    color: rgb(0.15, 0.2, 0.3),
  });
  page.drawText(
    `Issue Date: ${input.enrolledAt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })}`,
    {
      x: 380,
      y,
      size: 10,
      font: fontRegular,
      color: rgb(0.25, 0.3, 0.4),
    }
  );

  y -= 32;
  page.drawText(`Dear ${input.studentName},`, {
    x: 44,
    y,
    size: 12,
    font: fontBold,
    color: rgb(0.08, 0.1, 0.16),
  });

  if (input.college || input.branch) {
    y -= 18;
    page.drawText(
      `${input.branch ? `${input.branch}, ` : ""}${input.college || ""}`,
      {
        x: 44,
        y,
        size: 10,
        font: fontRegular,
        color: rgb(0.35, 0.4, 0.5),
      }
    );
  }

  y -= 28;
  const body1 = `Congratulations! On behalf of ${BRAND_CONFIG.name}, we are pleased to offer you an online technical internship position for the "${input.courseTitle}" program.`;
  page.drawText(body1, {
    x: 44,
    y,
    size: 10.5,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.28),
    maxWidth: width - 88,
    lineHeight: 15,
  });

  y -= 50;
  page.drawRectangle({
    x: 44,
    y: y - 78,
    width: width - 88,
    height: 92,
    color: rgb(0.96, 0.97, 1),
    borderColor: rgb(0.82, 0.88, 0.98),
    borderWidth: 1,
  });

  page.drawText("Internship Program Details", {
    x: 58,
    y: y - 4,
    size: 11,
    font: fontBold,
    color: rgb(0.11, 0.31, 0.85),
  });
  page.drawText(`Program Track: ${input.courseTitle}`, {
    x: 58,
    y: y - 24,
    size: 10,
    font: fontRegular,
  });
  page.drawText(
    `Duration & Effort: ${input.durationMonths} Month(s) (${input.totalHours} Guided Hours)`,
    { x: 58, y: y - 42, size: 10, font: fontRegular }
  );
  page.drawText("Mode: Online Self-Paced + Sequential Tasks & 1-on-1 Mentor Reviews", {
    x: 58,
    y: y - 60,
    size: 10,
    font: fontRegular,
  });

  y -= 114;
  const body2 =
    "During this internship, you will unlock sequential practical tasks inside your Student Portal. Upon completing every task sequentially and passing project evaluation, you will become eligible to download your Letter of Recommendation (LOR) and QR-Verified Completion Certificate.";
  page.drawText(body2, {
    x: 44,
    y,
    size: 10.5,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.28),
    maxWidth: width - 88,
    lineHeight: 15,
  });

  // Signature + QR
  const qrDataUrl = await QRCode.toDataURL(
    `${BRAND_CONFIG.siteUrl}/verify-certificate`,
    { width: 120, margin: 1 }
  );
  const qrImg = await doc.embedPng(Buffer.from(qrDataUrl.split(",")[1], "base64"));
  page.drawImage(qrImg, { x: width - 135, y: 80, width: 85, height: 85 });

  page.drawLine({
    start: { x: 44, y: 120 },
    end: { x: 220, y: 120 },
    thickness: 1,
    color: rgb(0.5, 0.56, 0.65),
  });
  page.drawText("Authorized Signatory", {
    x: 44,
    y: 104,
    size: 10.5,
    font: fontBold,
  });
  page.drawText(`Program Director, ${BRAND_CONFIG.name}`, {
    x: 44,
    y: 88,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.35, 0.4, 0.5),
  });

  return doc.save();
}

export interface LorPdfInput {
  lorCode: string;
  studentName: string;
  college?: string | null;
  branch?: string | null;
  courseTitle: string;
  durationMonths: number;
  averageScorePercent: number;
  completedAt: Date;
}

export async function generateLorPdf(input: LorPdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({
    x: 0,
    y: height - 110,
    width,
    height: 110,
    color: rgb(0.07, 0.09, 0.14),
  });
  page.drawRectangle({
    x: 0,
    y: height - 114,
    width,
    height: 4,
    color: rgb(0.92, 0.55, 0.08),
  });

  page.drawText(BRAND_CONFIG.name.toUpperCase(), {
    x: 44,
    y: height - 48,
    size: 18,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    "HQ: Near Vinoba Bhave University, Hazaribag - 825301, Jharkhand, India",
    {
      x: 44,
      y: height - 68,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.75, 0.82, 0.95),
    }
  );
  page.drawText(`Email: ${BRAND_CONFIG.supportEmail} | Web: ${BRAND_CONFIG.siteUrl}`, {
    x: 44,
    y: height - 84,
    size: 9,
    font: fontRegular,
    color: rgb(0.65, 0.72, 0.85),
  });

  let y = height - 155;
  page.drawText("LETTER OF RECOMMENDATION (LOR)", {
    x: 44,
    y,
    size: 18,
    font: fontBold,
    color: rgb(0.11, 0.31, 0.85),
  });

  y -= 24;
  page.drawText(`LOR Reference ID: ${input.lorCode}`, {
    x: 44,
    y,
    size: 10,
    font: fontBold,
  });
  page.drawText(
    `Date: ${input.completedAt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })}`,
    { x: 400, y, size: 10, font: fontRegular }
  );

  y -= 34;
  page.drawText("TO WHOMSOEVER IT MAY CONCERN", {
    x: 44,
    y,
    size: 11.5,
    font: fontBold,
    color: rgb(0.08, 0.1, 0.16),
  });

  y -= 26;
  const para1 = `We take immense pleasure in recommending ${input.studentName}${
    input.college ? ` (${input.branch ? `${input.branch}, ` : ""}${input.college})` : ""
  } who successfully completed a ${input.durationMonths}-month online internship in "${
    input.courseTitle
  }" with ${BRAND_CONFIG.name}.`;
  page.drawText(para1, {
    x: 44,
    y,
    size: 10.5,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.28),
    maxWidth: width - 88,
    lineHeight: 16,
  });

  y -= 66;
  const para2 = `Throughout the program, ${input.studentName} demonstrated strong technical discipline, timely execution across all sequential project milestones, and achieved an overall task evaluation score of ${input.averageScorePercent.toFixed(
    1
  )}%. Their practical deliverables, code organization, and documentation met industry standards.`;
  page.drawText(para2, {
    x: 44,
    y,
    size: 10.5,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.28),
    maxWidth: width - 88,
    lineHeight: 16,
  });

  y -= 72;
  const para3 = `We strongly endorse ${input.studentName} for engineering internships, full-time technical roles, and higher academic pursuits, and wish them continued success.`;
  page.drawText(para3, {
    x: 44,
    y,
    size: 10.5,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.28),
    maxWidth: width - 88,
    lineHeight: 16,
  });

  const qrDataUrl = await QRCode.toDataURL(
    `${BRAND_CONFIG.siteUrl}/verify-certificate`,
    { width: 120, margin: 1 }
  );
  const qrImg = await doc.embedPng(Buffer.from(qrDataUrl.split(",")[1], "base64"));
  page.drawImage(qrImg, { x: width - 135, y: 80, width: 85, height: 85 });

  page.drawLine({
    start: { x: 44, y: 120 },
    end: { x: 220, y: 120 },
    thickness: 1,
    color: rgb(0.5, 0.56, 0.65),
  });
  page.drawText("Mentor & Program Director", {
    x: 44,
    y: 104,
    size: 10.5,
    font: fontBold,
  });
  page.drawText(BRAND_CONFIG.name, {
    x: 44,
    y: 88,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.35, 0.4, 0.5),
  });

  return doc.save();
}
