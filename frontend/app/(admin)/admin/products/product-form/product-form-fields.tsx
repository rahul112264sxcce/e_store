"use client";

import type { ElementType, ReactNode } from "react";

import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import { Textarea } from "@/components/ui/textarea";

type CategoryOption = {
  label: string;
  value: string;
};

type ProductFormFieldApi = {
  state: {
    value: string | number | boolean | string[];
    meta: {
      isTouched: boolean;
      errors: { message?: string }[];
    };
  };
  handleChange: (value: string | number | boolean | string[]) => void;
  handleBlur: () => void;
};

type ProductFormFieldsProps<TField extends ElementType> = {
  form: {
    Field: TField;
  };
  categoryOptions: CategoryOption[];
  idPrefix?: string;
};

export default function ProductFormFields<TField extends ElementType>({
  form,
  categoryOptions,
  idPrefix = "product",
}: ProductFormFieldsProps<TField>) {
  const FormField = form.Field as (props: {
    name: string;
    children: (field: ProductFormFieldApi) => ReactNode;
  }) => ReactNode;
  return (
    <FieldGroup className="gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="name">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={`${idPrefix}-name`}>Name</FieldLabel>
                <Input
                  id={`${idPrefix}-name`}
                  value={String(field.state.value)}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Green Tea"
                  aria-invalid={isInvalid}
                />
                {isInvalid && (
                  <FieldDescription className="text-red-500">
                    {String(field.state.meta.errors[0]?.message)}
                  </FieldDescription>
                )}
              </Field>
            );
          }}
        </FormField>

        <FormField name="category_ids">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={`${idPrefix}-category`}>
                  Categories
                </FieldLabel>
                <MultiSelect
                  id={`${idPrefix}-category`}
                  options={categoryOptions}
                  value={field.state.value as string[]}
                  onValueChange={(nextValues) => {
                    field.handleChange(nextValues);
                    field.handleBlur();
                  }}
                  placeholder="Select categories"
                  searchPlaceholder="Search categories..."
                  emptyMessage="No categories found."
                  initialDisplayLimit={8}
                  aria-invalid={isInvalid}
                />
                {isInvalid && (
                  <FieldDescription className="text-red-500">
                    {String(field.state.meta.errors[0]?.message)}
                  </FieldDescription>
                )}
              </Field>
            );
          }}
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="price">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={`${idPrefix}-price`}>Price</FieldLabel>
                <Input
                  id={`${idPrefix}-price`}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter price"
                  value={
                    field.state.value === "" ? "" : (field.state.value as number)
                  }
                  onChange={(event) => {
                    const next = event.target.value;
                    field.handleChange(next === "" ? "" : Number(next));
                  }}
                  onBlur={field.handleBlur}
                  aria-invalid={isInvalid}
                />
                {isInvalid && (
                  <FieldDescription className="text-red-500">
                    {String(field.state.meta.errors[0]?.message)}
                  </FieldDescription>
                )}
              </Field>
            );
          }}
        </FormField>

        <FormField name="stock_quantity">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && field.state.meta.errors.length > 0;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={`${idPrefix}-stock`}>Stock</FieldLabel>
                <Input
                  id={`${idPrefix}-stock`}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Enter stock quantity"
                  value={
                    field.state.value === "" ? "" : (field.state.value as number)
                  }
                  onChange={(event) => {
                    const next = event.target.value;
                    field.handleChange(next === "" ? "" : Number(next));
                  }}
                  onBlur={field.handleBlur}
                  aria-invalid={isInvalid}
                />
                {isInvalid && (
                  <FieldDescription className="text-red-500">
                    {String(field.state.meta.errors[0]?.message)}
                  </FieldDescription>
                )}
              </Field>
            );
          }}
        </FormField>
      </div>

      <FormField name="description">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-description`}>
              Description
            </FieldLabel>
            <Textarea
              id={`${idPrefix}-description`}
              rows={4}
              value={String(field.state.value)}
              onChange={(event) => field.handleChange(event.target.value)}
              placeholder="Optional description"
            />
          </Field>
        )}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="is_active">
          {(field) => (
            <Field orientation="horizontal">
              <input
                id={`${idPrefix}-active`}
                type="checkbox"
                checked={field.state.value as boolean}
                onChange={(event) => field.handleChange(event.target.checked)}
              />
              <FieldLabel htmlFor={`${idPrefix}-active`}>Active</FieldLabel>
            </Field>
          )}
        </FormField>

        <FormField name="is_featured">
          {(field) => (
            <Field orientation="horizontal">
              <input
                id={`${idPrefix}-featured`}
                type="checkbox"
                checked={field.state.value as boolean}
                onChange={(event) => field.handleChange(event.target.checked)}
              />
              <FieldLabel htmlFor={`${idPrefix}-featured`}>Featured</FieldLabel>
            </Field>
          )}
        </FormField>
      </div>
    </FieldGroup>
  );
}
