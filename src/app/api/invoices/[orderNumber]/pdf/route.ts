import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession, isAdminRole } from "@/lib/auth";
import { generateInvoicePdf } from "@/lib/pdf";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderNumber } = await context.params;
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.toUpperCase() },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (order.userId !== session.user.id && !isAdminRole(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const pdfBytes = await generateInvoicePdf({
      invoiceNumber: order.invoiceNumber,
      orderNumber: order.orderNumber,
      date: order.createdAt,
      billingName: order.billingName,
      billingEmail: order.billingEmail,
      billingPhone: order.billingPhone,
      billingState: order.billingState,
      billingGstin: order.billingGstin,
      items: order.items.map((i) => ({ title: i.title, price: i.price })),
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      gstAmount: order.gstAmount,
      totalAmount: order.totalAmount,
      paymentGateway: order.paymentGateway,
      gatewayPaymentId: order.gatewayPaymentId,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${order.invoiceNumber}.pdf"`,
      },
    });
  } catch (err) {
    console.error("Invoice PDF error:", err);
    return NextResponse.json({ error: "Failed to generate invoice" }, { status: 500 });
  }
}
