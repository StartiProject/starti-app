const BASE_URL = "https://your-api-url.com"; // TODO: replace with your API base URL

const defaults = {
  headers: {
    Authorization: undefined as string | undefined,
  },
};

async function request<T>(method: string, path: string, body?: unknown): Promise<{ data: T }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (defaults.headers.Authorization) {
    headers["Authorization"] = defaults.headers.Authorization;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw { response: { data: errorData, status: response.status } };
  }

  const data: T = await response.json();
  return { data };
}

const api = {
  defaults,
  get: <T = any>(path: string) => request<T>("GET", path),
  post: <T = any>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T = any>(path: string, body?: unknown) => request<T>("PUT", path, body),
  delete: <T = any>(path: string) => request<T>("DELETE", path),
};

export default api;
