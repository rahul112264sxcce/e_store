"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import {
  changePassword,
  getApiErrorMessage,
} from "@/api-server/services/auth-services";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";

const changePasswordSchema = z
  .object({
    new_password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z.string().min(6, "Confirm password is required"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type ChangePasswordFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
};

export default function ChangePasswordForm({
  onSuccess,
  onCancel,
  showCancel = true,
}: ChangePasswordFormProps) {
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    defaultValues: {
      new_password: "",
      confirm_password: "",
    },
    validators: {
      onChange: changePasswordSchema,
      onSubmit: changePasswordSchema,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      setFormError("");

      try {
        await changePassword({
          new_password: value.new_password,
          confirm_password: value.confirm_password,
        });
        toast.success("Password changed successfully");
        form.reset();
        onSuccess?.();
      } catch (error) {
        const message = getApiErrorMessage(error, "Unable to change password");
        setFormError(message);
        toast.error(message, { id: "change-password-error" });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup className="gap-4">
        <form.Field name="new_password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="dialog-new-password">New password</FieldLabel>
                <PasswordInput
                  id="dialog-new-password"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                />
                {isInvalid ? (
                  <p className="text-sm text-destructive">
                    {String(field.state.meta.errors[0]?.message)}
                  </p>
                ) : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="confirm_password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="dialog-confirm-password">
                  Confirm new password
                </FieldLabel>
                <PasswordInput
                  id="dialog-confirm-password"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                />
                {isInvalid ? (
                  <p className="text-sm text-destructive">
                    {String(field.state.meta.errors[0]?.message)}
                  </p>
                ) : null}
              </Field>
            );
          }}
        </form.Field>

        {formError ? (
          <p className="text-sm text-destructive">{formError}</p>
        ) : null}
      </FieldGroup>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {showCancel && onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              Saving...
            </>
          ) : (
            "Save password"
          )}
        </Button>
      </div>
    </form>
  );
}
