import {
  useRepositoryStore,
} from "@/store/repositoryStore";

export const useRepositories =
  () => {
    return useRepositoryStore();
  };