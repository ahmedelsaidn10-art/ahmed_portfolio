import type { RequestHandler } from "express";
import { cloudinary, cloudinaryConfigured } from "../../config/cloudinary.js";
import { ApiError } from "../../utils/ApiError.js";
import { apiResponse } from "../../utils/ApiResponse.js";
import { mimeToFormat, type UploadInput } from "./uploads.validation.js";

const folderByPurpose = {
  "project-cover": "portfolio/projects/covers",
  "project-gallery": "portfolio/projects/gallery",
  favicon: "portfolio/settings",
} as const;

export const uploadImage: RequestHandler = async (request, response) => {
  if (!cloudinaryConfigured) {
    throw new ApiError(503, "Image uploads are not configured", "UPLOADS_UNAVAILABLE");
  }

  const { dataUri, purpose } = request.body as UploadInput;
  const mimeType = /^data:(image\/[a-zA-Z0-9.+-]+);base64,/.exec(dataUri)?.[1];
  const format = mimeType ? mimeToFormat[mimeType] : undefined;
  if (!format) throw new ApiError(422, "Unsupported image format", "INVALID_IMAGE_FORMAT");

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: folderByPurpose[purpose],
    resource_type: "image",
    allowed_formats: purpose === "favicon" ? ["png", "jpg", "webp", "ico", "svg"] : ["png", "jpg", "webp", "gif", "avif"],
  });

  response.status(201).json(apiResponse({ url: result.secure_url, publicId: result.public_id }));
};
