

    export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, { body, ...options } = {}) {
  const headers = { ...options.headers };
  const method = (options.method ?? "GET").toUpperCase();

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await fetch("/api/security/csrf", {
      credentials: "include",
      cache: "no-store",
      signal: options.signal
    });

    if (!csrf.ok) {
      throw new ApiError(
        "Beveiligingstoken ophalen is mislukt.", csrf.status
      );
    }

    headers["X-CSRF-TOKEN"] = (await csrf.json()).token;
  }

  if (body !== undefined && headers["Content-Type"] === undefined) {
    headers["Content-Type"] = "application/json";
  }

  const request = {
    ...options,
    credentials: "include",
    headers
  };

  if (body !== undefined) {
    request.body = JSON.stringify(body);
  }

  const result = await fetch(`/api${path}`, request);

  if (!result.ok) {
    const details = await result.json().catch(() => ({}));

    
    const messages = {
    400: "Controleer de invoer.",
    401: "Niet ingelogd.",
    403: "Onvoldoende rechten.",
    404: "Niet gevonden.",
    409: "Dit bestaat al.",
    502: "De API is tijdelijk niet bereikbaar."
};

    const message = details.message
      ?? messages[result.status]
      ?? `HTTP ${result.status}`;

    throw new ApiError(message, result.status, details.errors);
  }

  if (result.status === 204) {
    return null;
  }

  return result.json();
}
