import axios from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const toApiError = (err: unknown): ApiError => {
  if (err instanceof ApiError) return err;
  if (axios.isCancel(err)) return new ApiError("Request cancelled", null);
  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? null;
    const msg =
      status === null ? "Network error. Check your connection." : status >= 500 ? "The server had a problem." : ((err.response?.data as { message?: string } | undefined)?.message ?? err.message);
    return new ApiError(msg, status);
  }
  return new ApiError("Something went wrong", null);
};
