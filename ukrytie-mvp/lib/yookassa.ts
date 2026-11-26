import { randomUUID } from "crypto";

export async function createYooKassaPayment(
  totalRub: number,
  bookingId: string,
  description: string
): Promise<{ paymentId: string; paymentUrl: string }> {
  const shopId = process.env.YOO_KASSA_SHOP_ID;
  const secretKey = process.env.YOO_KASSA_SECRET_KEY;

  if (!shopId || !secretKey || shopId === "test_shop") {
    const mockPaymentId = `mock_${randomUUID()}`;
    return { paymentId: mockPaymentId, paymentUrl: `/booking/success?booking_id=${bookingId}` };
  }

  const returnUrl = process.env.NEXT_PUBLIC_YOO_KASSA_RETURN_URL || "http://localhost:3000/booking/success";

  const response = await fetch("https://api.yookassa.ru/v3/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotence-Key": randomUUID(),
      Authorization: `Basic ${Buffer.from(`${shopId}:${secretKey}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: { value: totalRub.toFixed(2), currency: "RUB" },
      capture: true,
      confirmation: { type: "redirect", return_url: `${returnUrl}?booking_id=${bookingId}` },
      description,
      metadata: { booking_id: bookingId },
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`YooKassa error: ${JSON.stringify(error)}`);
  }

  const payment = await response.json();
  return { paymentId: payment.id, paymentUrl: payment.confirmation.confirmation_url };
}
