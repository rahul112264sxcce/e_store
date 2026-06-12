import { NextResponse } from "next/server"
import { Resend } from "resend"
import { z } from "zod"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
})

const resend = new Resend(process.env.RESEND_API_KEY)

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

export async function POST(request: Request) {
  try {
    const payload = contactSchema.safeParse(await request.json())

    if (!payload.success) {
      return NextResponse.json(
        { message: payload.error.issues[0]?.message || "Please check the form and try again." },
        { status: 400 }
      )
    }

    const recipient = process.env.CONTACT_TO_EMAIL || process.env.RESEND_TO_EMAIL
    const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"

    if (!process.env.RESEND_API_KEY || !recipient) {
      return NextResponse.json(
        { message: "Email service is not configured yet." },
        { status: 500 }
      )
    }

    const { name, email, phone, subject, message } = payload.data

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
        <h2 style="margin-bottom: 16px;">New contact message</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <div style="margin-top: 20px; padding: 16px; background: #f8fafc; border-radius: 12px;">
          ${escapeHtml(message).replace(/\n/g, "<br />")}
        </div>
      </div>
    `

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [recipient],
      subject: `Contact form: ${subject}`,
      replyTo: email,
      html,
    })

    if (error) {
      return NextResponse.json(
        { message: "We could not send your message. Please try again." },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Thanks! Your message has been sent." })
  } catch {
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    )
  }
}
