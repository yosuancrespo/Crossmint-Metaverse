import axios, { AxiosInstance, AxiosRequestConfig } from "axios";

/**
 * Minimal HTTP client that injects the candidate id and retries transient errors.
 */
export class HttpClient {
  private readonly client: AxiosInstance;
  private readonly candidateId: string;

  constructor(
    candidateId: string,
    baseURL = "https://challenge.crossmint.com/api"
  ) {
    this.candidateId = candidateId;
    this.client = axios.create({
      baseURL,
      timeout: 20_000,
    });
  }

  private async requestWithRetry<T>(
    config: AxiosRequestConfig,
    attempts = 5
  ): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        const response = await this.client.request<T>(config);
        return response.data;
      } catch (error: any) {
        attempt += 1;
        const status = error?.response?.status;
        const retriable = status === 429 || (status >= 500 && status < 600);
        if (!retriable || attempt >= attempts) {
          throw error;
        }

        const delay = Math.round(500 * Math.pow(2, attempt - 1));
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  async post<T>(url: string, body: Record<string, unknown>): Promise<T> {
    return this.requestWithRetry<T>({
      method: "POST",
      url,
      data: { ...body, candidateId: this.candidateId },
    });
  }

  async delete<T>(url: string, body: Record<string, unknown>): Promise<T> {
    return this.requestWithRetry<T>({
      method: "DELETE",
      url,
      data: { ...body, candidateId: this.candidateId },
    });
  }

  async get<T>(url: string): Promise<T> {
    return this.requestWithRetry<T>({
      method: "GET",
      url,
    });
  }
}
