"use client"

import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { Loader2, Send } from "lucide-react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must be 10 digits.")
    .max(10, "Phone number must be 10 digits.")
    .regex(/^\d+$/, "Phone number must contain only digits."),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters."),
})

type ContactFormData = z.infer<typeof contactSchema>

type SubmitState = {
  type: "idle" | "success" | "error"
  message: string
}

function fieldError(errors: unknown[]) {
  const first = errors[0]
  if (typeof first === "string") return first
  if (first && typeof first === "object" && "message" in first) {
    return String((first as { message: unknown }).message)
  }
  return undefined
}

function isFieldInvalid(
  meta: { isTouched: boolean; isBlurred: boolean; errors: unknown[] },
  submissionAttempts: number
) {
  const hasError = meta.errors.length > 0
  const shouldShow = meta.isTouched || meta.isBlurred || submissionAttempts > 0
  return hasError && shouldShow
}

export default function ContactForm() {
  const [submitState, setSubmitState] = useState<SubmitState>({
    type: "idle",
    message: "",
  })

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    } satisfies ContactFormData,
    validators: {
      onChange: contactSchema,
      onSubmit: contactSchema,
    },
    onSubmit: async ({ value }) => {
      setSubmitState({ type: "idle", message: "" })

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(value),
        })

        const data: { message?: string } = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to send your message right now."
          )
        }

        form.reset()
        setSubmitState({
          type: "success",
          message: data.message || "Thanks! Your message has been sent.",
        })

        setTimeout(() => {
          setSubmitState({ type: "idle", message: "" })
        }, 4000)
      } catch (error) {
        setSubmitState({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        })
      }
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
      className="space-y-5"
    >
      <form.Subscribe selector={(state) => state.submissionAttempts}>
        {(submissionAttempts) => (
      <FieldGroup className="gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field
            name="name"
            validators={{ onChange: contactSchema.shape.name, onBlur: contactSchema.shape.name }}
          >
            {(field) => {
              const isInvalid = isFieldInvalid(field.state.meta, submissionAttempts)
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="name">Full name</FieldLabel>
                  <Input
                    id="name"
                    name={field.name}
                    placeholder="Your name"
                    autoComplete="name"
                    className="h-12 rounded-2xl"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid ? (
                    <FieldDescription className="text-destructive">
                      {fieldError(field.state.meta.errors)}
                    </FieldDescription>
                  ) : null}
                </Field>
              )
            }}
          </form.Field>

          <form.Field
            name="email"
            validators={{ onChange: contactSchema.shape.email, onBlur: contactSchema.shape.email }}
          >
            {(field) => {
              const isInvalid = isFieldInvalid(field.state.meta, submissionAttempts)
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="email">Email address</FieldLabel>
                  <Input
                    id="email"
                    name={field.name}
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="h-12 rounded-2xl"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid ? (
                    <FieldDescription className="text-destructive">
                      {fieldError(field.state.meta.errors)}
                    </FieldDescription>
                  ) : null}
                </Field>
              )
            }}
          </form.Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <form.Field
            name="phone"
            validators={{ onChange: contactSchema.shape.phone, onBlur: contactSchema.shape.phone }}
          >
            {(field) => {
              const isInvalid = isFieldInvalid(field.state.meta, submissionAttempts)
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="phone">Phone number</FieldLabel>
                  <Input
                    id="phone"
                    name={field.name}
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    className="h-12 rounded-2xl"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid ? (
                    <FieldDescription className="text-destructive">
                      {fieldError(field.state.meta.errors)}
                    </FieldDescription>
                  ) : null}
                </Field>
              )
            }}
          </form.Field>

          <form.Field
            name="subject"
            validators={{ onChange: contactSchema.shape.subject, onBlur: contactSchema.shape.subject }}
          >
            {(field) => {
              const isInvalid = isFieldInvalid(field.state.meta, submissionAttempts)
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor="subject">Subject</FieldLabel>
                  <Input
                    id="subject"
                    name={field.name}
                    placeholder="How can we help?"
                    className="h-12 rounded-2xl"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid ? (
                    <FieldDescription className="text-destructive">
                      {fieldError(field.state.meta.errors)}
                    </FieldDescription>
                  ) : null}
                </Field>
              )
            }}
          </form.Field>
        </div>

        <form.Field
          name="message"
          validators={{ onChange: contactSchema.shape.message, onBlur: contactSchema.shape.message }}
        >
          {(field) => {
            const isInvalid = isFieldInvalid(field.state.meta, submissionAttempts)
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="message">Message</FieldLabel>
                <Textarea
                  id="message"
                  name={field.name}
                  placeholder="Tell us a little about what you need..."
                  className="min-h-36 rounded-3xl"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={isInvalid}
                />
                {isInvalid ? (
                  <FieldDescription className="text-destructive">
                    {fieldError(field.state.meta.errors)}
                  </FieldDescription>
                ) : null}
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>
        )}
      </form.Subscribe>

      {submitState.type !== "idle" ? (
        <p
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm ${
            submitState.type === "success"
              ? "bg-emerald-500/10 text-emerald-700"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {submitState.message}
        </p>
      ) : null}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-12 w-full rounded-2xl sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send message
              </>
            )}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
