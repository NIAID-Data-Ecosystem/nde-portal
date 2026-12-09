import axios from 'axios';
import fs from 'fs/promises';
import { SiteConfig } from 'src/components/page-container/types';

const CONFIG_FILE_PATH = 'configs/site.config.json';

// Fetch NDE PORTAL repository information from GitHub
const fetchRepositoryInfo = async () => {
  try {
    console.log('Generating footer content...');

    const owner = 'NIAID-Data-Ecosystem';
    const repo = 'nde-portal';
    const branch = process.env.GITHUB_BRANCH;

    if (!branch) {
      console.warn('GITHUB_BRANCH environment variable is not set');
      return;
    }

    const url = `https://api.github.com/repos/${owner}/${repo}/branches/${branch}`;
    // Authenticate when a token is available: unauthenticated requests share a
    // 60 req/hr per-IP limit, which CI runners routinely exhaust (403).
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.GH_API_KEY && {
          Authorization: `Bearer ${process.env.GH_API_KEY}`,
        }),
      },
    });

    return response.data;
  } catch (err: any) {
    console.error(
      'Error fetching repository info:',
      err.message,
      err.response?.data?.message ?? '',
    );
    throw err;
  }
};

// Read existing config file or create empty one
const readOrCreateConfig = async () => {
  try {
    const data = await fs.readFile(CONFIG_FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      // File doesn't exist, create empty config
      const emptyConfig = {};
      await fs.writeFile(
        CONFIG_FILE_PATH,
        JSON.stringify(emptyConfig, null, 2),
      );
      return emptyConfig;
    }
    // If JSON is invalid, return empty object
    console.warn('Invalid JSON in config file, using empty config');
    return {};
  }
};

// Update config file with footer information
const updateConfigWithFooter = async (config: SiteConfig, repoData: any) => {
  const commitDate = repoData?.commit?.commit?.committer?.date;
  const formattedDate = commitDate ? commitDate.split('T')[0] : '';
  // The wording and link are footer copy in the config (footer.contentUpdate).
  // Without a date (GITHUB_BRANCH is only set in CI) keep the link readable:
  // an empty label leaves the footer link with no accessible name.
  const { contentUpdate } = config.footer;
  const label = formattedDate
    ? contentUpdate.label.replace('{{date}}', formattedDate)
    : contentUpdate.fallbackLabel;
  const updatedConfig = {
    ...config,
    footer: {
      ...config.footer,
      lastUpdate: [
        {
          label,
          href: contentUpdate.href,
        },
      ],
    },
  };

  await fs.writeFile(CONFIG_FILE_PATH, JSON.stringify(updatedConfig, null, 2));
  console.log(
    `Site configuration(configs/site.config.json) file updated successfully. Label: ${label}`,
  );
};

// Main execution
const main = async () => {
  try {
    const repoData = await fetchRepositoryInfo();
    const config = await readOrCreateConfig();
    await updateConfigWithFooter(config, repoData);
  } catch (err: any) {
    console.error('Failed to update config:', err.message);
    process.exit(1);
  }
};

main();
