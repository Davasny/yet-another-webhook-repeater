type ApiOptions = {
  accessToken?: string;
  body?: unknown;
  method?: string;
};

export class CliApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "CliApiError";
    this.payload = payload;
    this.status = status;
  }
}

export const createCliApiUrl = (baseUrl: string, pathname: string) => {
  return new URL(pathname, baseUrl).toString();
};

export const apiRequest = async <T>(
  baseUrl: string,
  pathname: string,
  options: ApiOptions = {},
) => {
  const requestUrl = createCliApiUrl(baseUrl, pathname);
  const response = await fetch(requestUrl, {
    body: options.body ? JSON.stringify(options.body) : undefined,
    headers: {
      ...(options.accessToken
        ? { authorization: `Bearer ${options.accessToken}` }
        : {}),
      ...(options.body ? { "content-type": "application/json" } : {}),
    },
    method: options.method ?? (options.body ? "POST" : "GET"),
  });

  const payload = (await response.json().catch(() => null)) as T | null;

  if (!response.ok) {
    const notFoundHint =
      response.status === 404
        ? ` Check that the app server is running and that CLI routes are available at ${baseUrl}.`
        : "";
    throw new CliApiError(
      `Request failed with status ${response.status} for ${requestUrl}.${notFoundHint}`,
      response.status,
      payload,
    );
  }

  return payload as T;
};
