export class HonoRouteError extends Error {
  readonly headers?: HeadersInit;
  readonly status: number;

  constructor({
    headers,
    message,
    status,
  }: {
    headers?: HeadersInit;
    message: string;
    status: number;
  }) {
    super(message);
    this.name = "HonoRouteError";
    this.headers = headers;
    this.status = status;
  }
}

export const isHonoRouteError = (error: unknown): error is HonoRouteError => {
  return error instanceof HonoRouteError;
};
