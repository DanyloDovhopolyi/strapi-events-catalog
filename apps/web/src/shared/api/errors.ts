export type AppErrorKind =
  "timeout" | "aborted" | "network" | "http" | "invalid-response" | "not-found";

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status: number | undefined;

  constructor(
    kind: AppErrorKind,
    message: string,
    options?: { status?: number; cause?: unknown },
  ) {
    super(message, { cause: options?.cause });
    this.name = "AppError";
    this.kind = kind;
    this.status = options?.status;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
