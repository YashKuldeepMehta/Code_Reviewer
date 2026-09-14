import { create } from "zustand";

import {
  getGithubRepositories,
  getConnectedRepositories,
  connectRepository,
  disconnectRepository,
} from "@/services/repoService";

export const useRepositoryStore =
  create((set, get) => ({
    githubRepositories: [],

    connectedRepositories: [],

    loading: false,

    fetchRepositories:
      async () => {
        try {
          set({
            loading: true,
          });

          const [
            githubRepos,
            connectedRepos,
          ] = await Promise.all([
            getGithubRepositories(),
            getConnectedRepositories(),
          ]);

          set({
            githubRepositories:
              githubRepos.repositories,

            connectedRepositories:
              connectedRepos.repositories,

            loading: false,
          });
        } catch (error) {
          console.error(error);

          set({
            loading: false,
          });
        }
      },

    connectRepository:
      async (repo) => {
        try {
          const response =
            await connectRepository(
              repo
            );

          set((state) => ({
            connectedRepositories:
              [
                response.repository,
                ...state.connectedRepositories,
              ],
          }));
        } catch (error) {
          console.error(error);
        }
      },

    disconnectRepository:
      async (repositoryId) => {
        try {
          await disconnectRepository(
            repositoryId
          );

          set((state) => ({
            connectedRepositories:
              state.connectedRepositories.filter(
                (repo) =>
                  repo._id !==
                  repositoryId
              ),
          }));
        } catch (error) {
          console.error(error);
        }
      },
  }));