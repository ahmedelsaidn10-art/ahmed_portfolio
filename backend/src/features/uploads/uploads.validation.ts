import { z } from "zod";

const mimeToFormat: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

const uploadSchema = z.object({
  dataUri: z.string().max(7_100_000),
  purpose: z.enum(["project-cover", "project-gallery", "favicon"]),
}).superRefine(({ dataUri, purpose }, context) => {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUri);
  if (!match) {
    context.addIssue({ code: "custom", path: ["dataUri"], message: "Expected a base64 encoded image data URI" });
    return;
  }

  const [, mimeType, encodedData] = match;
  const format = mimeToFormat[mimeType];
  const allowedFormats = purpose === "favicon"
    ? ["png", "jpg", "webp", "ico", "svg"]
    : ["png", "jpg", "webp", "gif", "avif"];

  if (!format || !allowedFormats.includes(format)) {
    context.addIssue({ code: "custom", path: ["dataUri"], message: "This image format is not supported for the selected upload" });
    return;
  }

  const maxBytes = purpose === "favicon" ? 1024 * 1024 : 5 * 1024 * 1024;
  if (Buffer.from(encodedData, "base64").byteLength > maxBytes) {
    context.addIssue({ code: "custom", path: ["dataUri"], message: `Image must be ${purpose === "favicon" ? "1 MB" : "5 MB"} or smaller` });
  }
});

export { uploadSchema, mimeToFormat };
export type UploadInput = z.infer<typeof uploadSchema>;
