import { VideoInterface } from "@/models/Video";
export type VideoFormData = Omit<VideoInterface, "_id">;
type FetchOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, string>;
  body?: unknown;
};
class ApiClient {
  private async Fetch<T>(
    endpoint: string,
    options: FetchOptions = {},
  ): Promise<T> {
    const { method = "GET", headers = {}, body } = options;
    const defaultHeaders = {
      "Content-Type": "application/json",
      ...headers,
    };
    const response = await fetch(`/api${endpoint}`, {
      method,
      headers: defaultHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });
    console.log(response);
    if (!response.ok) {
      throw new Error(
        `API request failed with status ${response.status} and message: ${response.statusText}`,
      );
    }
    return response.json();
  }

  // get all videos
  async getVideos() {
    return this.Fetch("/video");
  }

  // create a video
  async createVideo(data: VideoFormData) {
    return this.Fetch("/video", {
      method: "POST",
      body: data,
    });
  }

  // get one video
  async getOneVideo(id: string) {
    return this.Fetch(`/video/${id}`);
  }
}
export const apiClient = new ApiClient();
