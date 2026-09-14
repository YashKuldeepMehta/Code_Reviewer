import api from "@/lib/axios";

export const getGithubRepositories =
  async () => {
    const response =
      await api.get(
        "/repo/github"
      );

    return response.data;
  };

export const getConnectedRepositories =
  async () => {
    const response =
      await api.get(
        "/repo"
      );

    return response.data;
  };

export const connectRepository =
  async (repoData) => {
    const response =
      await api.post(
        "/repo/connect",
        repoData
      );

    return response.data;
  };

export const disconnectRepository =
  async (repositoryId) => {
    const response =
      await api.delete(
        `/repo/${repositoryId}`
      );

    return response.data;
  };