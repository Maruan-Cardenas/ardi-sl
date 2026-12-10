import { NextResponse } from "next/server";

interface ContactPayload {
  nombre?: string;
  email?: string;
  telefono?: string;
  asunto?: string;
  mensaje?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;
    const nombre = body.nombre?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const telefono = body.telefono?.trim() ?? "";
    const asunto = body.asunto?.trim() ?? "";
    const mensaje = body.mensaje?.trim() ?? "";

    if (!nombre || !email || !telefono || !mensaje) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios." },
        { status: 400 }
      );
    }

    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey || !privateKey) {
      console.error("Missing EmailJS environment variables.");
      return NextResponse.json(
        { error: "Configuración de correo incompleta en el servidor." },
        { status: 500 }
      );
    }

    const emailJsResponse = await fetch(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          accessToken: privateKey,
          template_params: {
            nombre,
            email,
            telefono,
            asunto,
            mensaje,
          },
        }),
      }
    );

    if (!emailJsResponse.ok) {
      const errorText = await emailJsResponse.text();
      console.error("EmailJS API error:", emailJsResponse.status, errorText);
      return NextResponse.json(
        { error: "No se pudo enviar el correo mediante EmailJS." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact route error:", error);
    return NextResponse.json(
      { error: "Error interno al procesar la solicitud." },
      { status: 500 }
    );
  }
}
