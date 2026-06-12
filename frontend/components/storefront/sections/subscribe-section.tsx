"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import Section from "@/components/storefront/layout/section";
import { useAddSubscribe } from "@/api-server/hooks/subscribe-hook";

const subscribeSchema = z.object({
    email: z.string().check(z.email("Invalid email address")),
});

export default function SubscribeSection() {
    const [success, setSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const { mutateAsync: subscribe } = useAddSubscribe();

    const form = useForm({
        defaultValues: {
            email: "",
        },
        validators: {
            onChange: subscribeSchema,
        },
        onSubmit: async ({ value }) => {
            setErrorMessage(null);
            try {
                await subscribe({ email: value.email });
                setSuccess(true);
                form.reset();
                setTimeout(() => setSuccess(false), 3000);
            } catch (error: any) {
                setErrorMessage(error?.response?.data?.message || "Something went wrong");
                setTimeout(() => setErrorMessage(null), 3000);
            }
        },
    });

    return (
        <Section className="bg-primary/10 px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
                    Join the tea club
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                    Get restock alerts, offers, and brewing notes.
                </h2>
                <p className="mt-4 text-muted-foreground">
                    We&apos;ll keep it simple new blends, seasonal deals, and practical tea tips.
                </p>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.handleSubmit();
                    }}
                >
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <form.Field
                            name="email"
                        >
                            {(field) => (
                                <div className="flex flex-col items-start gap-1">
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        value={field.state.value}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        onBlur={field.handleBlur}
                                        className="h-10 min-w-0 max-sm:w-full rounded-full border bg-background px-5 text-sm outline-none focus:ring-2 focus:ring-primary sm:w-80"
                                    />
                                    {field.state.meta.errors?.[0] && (
                                        <p className="pl-3 text-xs text-destructive">
                                            {field.state.meta.errors[0].message}
                                        </p>
                                    )}
                                </div>
                            )}
                        </form.Field>

                        <form.Subscribe selector={(state) => state.isSubmitting}>
                            {(isSubmitting) => (
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="h-10 w-[140px] bg-primary text-secondary"
                                >
                                    {isSubmitting ? "Subscribing..." : "Subscribe"}
                                </Button>
                            )}
                        </form.Subscribe>
                    </div>
                </form>

                {success && (
                    <p className="mt-4 text-sm font-medium text-green-600">
                        You&apos;re subscribed!
                    </p>
                )}

                {errorMessage && (
                    <p className="mt-4 text-sm font-medium text-destructive">
                        {errorMessage}
                    </p>
                )}
            </div>
        </Section>
    );
}
