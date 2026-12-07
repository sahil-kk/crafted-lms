const getBaseUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl !== undefined && envUrl !== "") {
    return envUrl.endsWith("/api") ? envUrl : `${envUrl}/api`;
  }
  return "/api";
};

export const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth-token");
};

export const setAuthToken = (token: string) => {
  localStorage.setItem("auth-token", token);
};

export const removeAuthToken = () => {
  localStorage.removeItem("auth-token");
};

type FetchOptions = RequestInit & {
  params?: Record<string, string>;
  timeout?: number;
};

export const apiClient = async <T>(endpoint: string, options: FetchOptions = {}): Promise<T> => {
  const { params, headers, timeout = 45000, ...customConfig } = options;

  const token = getAuthToken();
  const isFormData = customConfig.body instanceof FormData;
  
  const config: RequestInit = {
    ...customConfig,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  let url = `${getBaseUrl()}${cleanEndpoint}`;
  if (params && Object.keys(params).length > 0) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  let response: Response;
  try {
    response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw err;
  }

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error("File is too large for server upload (413 Content Too Large).");
    }
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { msg: response.statusText };
    }
    throw new Error(errorData.msg || errorData.message || "An error occurred");
  }

  // Handle empty responses
  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return {} as T;
  }

  return response.json();
};
