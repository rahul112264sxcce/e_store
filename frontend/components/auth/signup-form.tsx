"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { signIn } from "next-auth/react"
import { Loader2 } from "lucide-react"
import { z } from "zod"
import { toast } from "sonner"

import {
  completeRegistration,
  getApiErrorMessage,
} from "@/api-server/services/auth-services"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const signupSchema = z
  .object({
    email: z.string().email("Please enter a valid email address"),
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z.string().min(6, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  })

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const signupForm = useForm({
    defaultValues: {
      email: "",
      first_name: "",
      last_name: "",
      password: "",
      confirm_password: "",
    },
    validators: {
      onBlur: signupSchema,
      onSubmit: signupSchema,
      onChange: signupSchema,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true)
      setFormError("")

      const normalizedEmail = value.email.trim().toLowerCase()

      try {
        await completeRegistration({
          email: normalizedEmail,
          first_name: value.first_name.trim(),
          last_name: value.last_name.trim() || undefined,
          password: value.password,
          confirm_password: value.confirm_password,
        })

        const loginResponse = await signIn("credentials", {
          redirect: false,
          email: normalizedEmail,
          password: value.password,
        })

        if (loginResponse?.ok) {
          router.push("/")
          router.refresh()
          return
        }

        router.push("/auth/login")
      } catch (error) {
        const message = getApiErrorMessage(error, "Unable to complete registration")
        setFormError(message)
        toast.error(message, { id: "signup-register-error" })
      } finally {
        setIsSubmitting(false)
      }
    },
  })

  return (
    <div className={cn("flex w-full flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create your account</CardTitle>
          <CardDescription>
            Join us in one quick step and start shopping.
          </CardDescription>
        </CardHeader>
        <CardContent>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              signupForm.handleSubmit()
            }}
          >
            <FieldGroup>

              <div className="div grid grid-cols-2 gap-2">
                <signupForm.Field name="first_name">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && field.state.meta.errors.length > 0
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor="signup-first-name">First name</FieldLabel>
                        <Input
                          id="signup-first-name"
                          placeholder="Enter your first name"
                          value={field.state.value}
                          onChange={(event) => field.handleChange(event.target.value)}
                          onBlur={field.handleBlur}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid ? (
                          <FieldDescription className="text-red-500">
                            {String(field.state.meta.errors[0]?.message)}
                          </FieldDescription>
                        ) : null}
                      </Field>
                    )
                  }}
                </signupForm.Field>

                <signupForm.Field name="last_name">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor="signup-last-name">Last name</FieldLabel>
                      <Input
                        id="signup-last-name"
                        placeholder="Enter your last name"
                        value={field.state.value}
                        onChange={(event) => field.handleChange(event.target.value)}
                        onBlur={field.handleBlur}
                      />
                    </Field>
                  )}
                </signupForm.Field>
              </div>

              <signupForm.Field name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && field.state.meta.errors.length > 0

                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        value={field.state.value}
                        onChange={(event) => field.handleChange(event.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                      />
                      {isInvalid ? (
                        <FieldDescription className="text-red-500">
                          {String(field.state.meta.errors[0]?.message)}
                        </FieldDescription>
                      ) : null}
                    </Field>
                  )
                }}
              </signupForm.Field>

              <div className="div grid grid-cols-2 gap-2">
                <signupForm.Field name="password">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && field.state.meta.errors.length > 0

                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                        <PasswordInput
                          id="signup-password"
                          placeholder="Enter your password"
                          value={field.state.value}
                          onChange={(event) => field.handleChange(event.target.value)}
                          onBlur={field.handleBlur}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid ? (
                          <FieldDescription className="text-red-500">
                            {String(field.state.meta.errors[0]?.message)}
                          </FieldDescription>
                        ) : null}
                      </Field>
                    )
                  }}
                </signupForm.Field>

                <signupForm.Field name="confirm_password">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched && field.state.meta.errors.length > 0

                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor="signup-confirm-password">
                          Confirm password
                        </FieldLabel>
                        <PasswordInput
                          id="signup-confirm-password"
                          placeholder="Confirm your password"
                          value={field.state.value}
                          onChange={(event) => field.handleChange(event.target.value)}
                          onBlur={field.handleBlur}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid ? (
                          <FieldDescription className="text-red-500">
                            {String(field.state.meta.errors[0]?.message)}
                          </FieldDescription>
                        ) : null}
                      </Field>
                    )
                  }}
                </signupForm.Field>
              </div>

              <Field>
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Create account"
                  )}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <FieldDescription className="pt-2 text-center">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </FieldDescription>
        </CardContent>
      </Card>
    </div>
  )
}
