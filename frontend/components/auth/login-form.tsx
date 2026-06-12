"use client";
import { useState } from "react";
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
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
    FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/auth/password-input"
import { z } from "zod"
import { useForm } from "@tanstack/react-form"
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import ApiErrorAlert from "@/components/common/api-error-alert";
import { getRedirectPathForRole } from "@/lib/auth-redirect";
import { waitForSessionWithRole } from "@/lib/wait-for-session";


const LoginSchemas = z.object({
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof LoginSchemas>;

function getLoginErrorMessage(error?: string | null) {
    if (error === "CredentialsSignin") {
        return "Invalid email or password.";
    }

    return "Unable to sign in. Please try again.";
}

export function LoginForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const router = useRouter();
    const [formError, setFormError] = useState("");

    async function handleGoogleSignIn() {
        await signIn("google", { callbackUrl: "/auth/post-login" });
    }

    const form = useForm({
        defaultValues: {
            email: "",
            password: "",
        },
        validators: {
            onSubmit: LoginSchemas,
            onBlur: LoginSchemas,
            onChange: LoginSchemas,
        },
        onSubmit: async ({ value }: { value: LoginFormData }) => {
            setFormError("");

            try {
                const response = await signIn("credentials", { redirect: false, ...value });

                if (response?.ok) {
                    const session = await waitForSessionWithRole();
                    const redirectPath = getRedirectPathForRole(session?.user?.role);
                    router.replace(redirectPath);
                    router.refresh();
                    return;
                }

                const message = getLoginErrorMessage(response?.error);
                setFormError(message);
                toast.error(message, { id: "login-error" });
            } catch (error) {
                console.error("Login failed:", error);
                const message = getLoginErrorMessage();
                setFormError(message);
                toast.error(message, { id: "login-error" });
            }
        }

    });
    return (
        <div className={cn("mx-auto flex w-full max-w-sm flex-col gap-6", className)} {...props}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Welcome back</CardTitle>
                    <CardDescription>
                        Login with your email or Google account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ApiErrorAlert message={formError} className="mb-4" />
                    <form id="login-form" onSubmit={(e) => {
                        e.preventDefault();
                        form.handleSubmit(e);
                    }}>
                        <FieldGroup>
                            <Field>
                                <Button variant="outline" type="button" onClick={handleGoogleSignIn}>
                                    <Image
                                        src="/google.svg"
                                        alt=""
                                        width={20}
                                        height={20}
                                        className="size-5"
                                        aria-hidden
                                    />
                                    Login with Google
                                </Button>
                            </Field>
                            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                                Or continue with
                            </FieldSeparator>
                            <form.Field name="email">
                                {(field) => {
                                    const isInvalid =
                                        field.state.meta.isTouched &&
                                        field.state.meta.errors.length > 0;
                                    return (
                                        <Field data-invalid={isInvalid} >
                                            <FieldLabel htmlFor="email">Email</FieldLabel>
                                            <Input
                                                id="email"
                                                name={field.name}
                                                value={field.state.value}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                placeholder="you@example.com"
                                                onBlur={field.handleBlur}
                                                aria-invalid={isInvalid}
                                            />
                                            {isInvalid && field.state.meta.errors.length > 0 && (
                                                <FieldDescription className="text-red-500">
                                                    {typeof field.state.meta.errors[0] === 'string'
                                                        ? field.state.meta.errors[0]
                                                        : "Invalid email"}
                                                </FieldDescription>
                                            )}
                                        </Field>
                                    )
                                }}
                            </form.Field>
                            <form.Field name="password">
                                {(field) => {
                                    const isInvalid =
                                        field.state.meta.isTouched &&
                                        field.state.meta.errors.length > 0;
                                    return (
                                        <Field data-invalid={isInvalid}>
                                            <FieldLabel htmlFor="password">Password</FieldLabel>
                                            <PasswordInput
                                                id="password"
                                                name={field.name}
                                                value={field.state.value}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                                    field.handleChange(e.target.value)
                                                }
                                                onBlur={field.handleBlur}
                                                aria-invalid={isInvalid}
                                                placeholder="enter your password"
                                            />
                                            {isInvalid && field.state.meta.errors.length > 0 && (
                                                <FieldDescription className="text-red-500">
                                                    {typeof field.state.meta.errors[0] === 'string'
                                                        ? field.state.meta.errors[0]
                                                        : "Invalid password"}
                                                </FieldDescription>
                                            )}
                                        </Field>
                                    )
                                }}
                            </form.Field>
                            <Field>
                                <Button type="submit">Login</Button>
                                <FieldDescription className="text-center">
                                    Don&apos;t have an account?{" "}
                                    <Link href="/auth/signup" className="font-medium text-primary hover:underline">
                                        Sign up
                                    </Link>
                                </FieldDescription>
                            </Field>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
