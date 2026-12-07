import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { contactSchema } from "@/validators/schemas";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = contactSchema.parse(body);

    const saved = await prisma.contactMessage.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject.trim(),
        message: data.message.trim(),
      },
    });

    return apiSuccess({ id: saved.id, message: "Your message has been received." }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
