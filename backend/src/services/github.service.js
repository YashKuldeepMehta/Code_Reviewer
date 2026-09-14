const axios = require("axios");

const githubApi = axios.create({
  baseURL: "https://api.github.com",
});

const getUserRepositories = async (
  accessToken
) => {
  const response = await githubApi.get(
    "/user/repos",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept:
          "application/vnd.github+json",
      },
      params: {
        sort: "updated",
        per_page: 100,
      },
    }
  );

  return response.data;
};

module.exports = {
  getUserRepositories,
};