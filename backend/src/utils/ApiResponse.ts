export function apiResponse<T>(data?: T, message?: string) {
  return { success: true as const, ...(message ? { message } : {}), ...(data === undefined ? {} : { data }) };
}
