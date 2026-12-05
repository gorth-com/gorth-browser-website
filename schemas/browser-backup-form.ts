import { z } from "@gorth-com/structure/cores/zod";

export const browserBackupFormSchema = z.object({
  name: z.string().min(1).max(80),
  deviceName: z.string().min(1).max(80),
  file: z
    .file()
    .nullable()
    .refine(
      (file) => Boolean(file?.size),
      "Choose a Browser backup JSON file.",
    ),
});
