const axios = require("axios");

const listWebhooks = async (accessToken, owner, repo) => {
  const response = await axios.get(
    `https://api.github.com/repos/${owner}/${repo}/hooks`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    }
  );
  return response.data;
};

const deleteWebhook = async (accessToken, owner, repo, webhookId) => {
  try {
    await axios.delete(
      `https://api.github.com/repos/${owner}/${repo}/hooks/${webhookId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
        },
      }
    );
  } catch (error) {
    if (error.response?.status === 404) {
      console.log(`Webhook ${webhookId} on ${owner}/${repo} already gone — nothing to do`);
      return;
    }
    throw error;
  }
};


const createWebhook = async (accessToken, owner, repo) => {
  try {
    const existingHooks = await listWebhooks(accessToken, owner, repo);
    const staleHooks = existingHooks.filter(
      (hook) => hook.config?.url === process.env.GITHUB_WEBHOOK_URL
    );

    for (const stale of staleHooks) {
      console.log(
        `Found stale webhook ${stale.id} on ${owner}/${repo} pointing at our URL — removing before creating a fresh one`
      );
      await deleteWebhook(accessToken, owner, repo, stale.id);
    }
  } catch (error) {
    console.log(
      "Failed to check for stale webhooks before creating a new one (continuing anyway):",
      error.response?.data || error.message
    );
  }

  const response = await axios.post(
    `https://api.github.com/repos/${owner}/${repo}/hooks`,
    {
      name: "web",
      active: true,
      events: ["pull_request","push"],
      config: {
        url: process.env.GITHUB_WEBHOOK_URL,
        content_type: "json",
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
      },
    }
  );

  return response.data;
};

module.exports = {
  createWebhook,
  deleteWebhook,
  listWebhooks,
};