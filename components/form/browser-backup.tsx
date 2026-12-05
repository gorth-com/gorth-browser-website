"use client";

import { useId, useRef } from "react";
import { useForm } from "@gorth-com/primitive/cores/tanstack/form";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@gorth-com/primitive/default/field";
import { Input } from "@gorth-com/primitive/default/input";
import { browserBackupFormSchema } from "@/schemas/browser-backup-form";

export function BrowserBackupForm({
  pending,
  onSubmit,
}: {
  pending: boolean;
  onSubmit: (value: {
    name: string;
    deviceName: string;
    file: File;
  }) => Promise<boolean>;
}) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const form = useForm({
    defaultValues: { name: "", deviceName: "", file: null as File | null },
    validators: { onSubmit: browserBackupFormSchema },
    onSubmit: async ({ value, formApi }) => {
      if (value.file && (await onSubmit({ ...value, file: value.file }))) {
        formApi.reset();
        if (fileInput.current) fileInput.current.value = "";
      }
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["name", "deviceName"] as const).map((name) => (
            <form.Field key={name} name={name}>
              {(field) => {
                const invalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={id + name}>
                      {name === "name" ? "Backup name" : "Device name"}
                    </FieldLabel>
                    <Input
                      id={id + name}
                      name={field.name}
                      value={field.state.value}
                      required
                      maxLength={80}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder={name === "name" ? "My browser" : "My Mac"}
                      aria-invalid={invalid}
                    />
                    {invalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                );
              }}
            </form.Field>
          ))}
          <form.Field name="file">
            {(field) => {
              const invalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={id + "-file"}>
                    Browser JSON export
                  </FieldLabel>
                  <Input
                    id={id + "-file"}
                    name={field.name}
                    ref={fileInput}
                    type="file"
                    accept=".json,application/json"
                    required
                    aria-invalid={invalid}
                    onBlur={field.handleBlur}
                    onChange={(event) =>
                      field.handleChange(event.target.files?.[0] ?? null)
                    }
                  />
                  {invalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(submitting) => (
              <Button
                className="self-end"
                type="submit"
                disabled={pending || submitting}
              >
                Save backup
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  );
}
