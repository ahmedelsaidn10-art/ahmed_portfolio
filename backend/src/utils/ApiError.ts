export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: { field: string; message: string }[];

  constructor(statusCode: number, message: string, code = "API_ERROR", details?: { field: string; message: string }[]) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
