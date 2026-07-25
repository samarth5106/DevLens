const DEPLOYMENT_KEYWORDS = [
    { keyword: "vercel", platform: "Vercel" },
    { keyword: "netlify", platform: "Netlify" },
    { keyword: "render", platform: "Render" },
    { keyword: "railway", platform: "Railway" }
];

function extractDeploymentPlatform(description) {
    if (!description) {
        return null;
    }

    const lowerDescription = description.toLowerCase();

    for (const entry of DEPLOYMENT_KEYWORDS) {
        if (lowerDescription.includes(entry.keyword)) {
            return entry.platform;
        }
    }

    return null;
}

export function analyzeActivity(repoData) {
    if (!Array.isArray(repoData) || repoData.length === 0) {
        return null;
    }

    let lastActiveRepo = repoData[0];
    let newestRepo = repoData[0];
    let oldestRepo = repoData[0];

    for (const repo of repoData) {
        if (new Date(repo.pushed_at) > new Date(lastActiveRepo.pushed_at)) {
            lastActiveRepo = repo;
        }

        if (new Date(repo.created_at) > new Date(newestRepo.created_at)) {
            newestRepo = repo;
        }

        if (new Date(repo.created_at) < new Date(oldestRepo.created_at)) {
            oldestRepo = repo;
        }
    }

    return { lastActiveRepo, newestRepo, oldestRepo };
}

export function analyzeDeployment(repoData, username) {
    const deployedProjects = [];

    for (const repo of repoData || []) {
        if (repo.homepage && repo.homepage.trim() !== "") {
            deployedProjects.push({
                name: repo.name,
                platform: "Homepage",
                url: repo.homepage
            });
            continue;
        }

        if (repo.has_pages) {
            deployedProjects.push({
                name: repo.name,
                platform: "GitHub Pages",
                url: `https://${username}.github.io/${repo.name}`
            });
            continue;
        }

        const platform = extractDeploymentPlatform(repo.description);

        if (platform) {
            deployedProjects.push({
                name: repo.name,
                platform,
                url: "Mentioned in description"
            });
        }
    }

    return {
        deployedCount: deployedProjects.length,
        deployedProjects
    };
}

export function analyzeRepositories(repoData) {
    const totalRepo = Array.isArray(repoData) ? repoData.length : 0;
    let totalStars = 0;
    let totalForkedRepos = 0;
    const languageAnalysis = {};
    let mostStarredRepo = null;

    for (const repo of repoData || []) {
        totalStars += repo.stargazers_count || 0;

        if (repo.fork) {
            totalForkedRepos += 1;
        }

        if (!mostStarredRepo || (repo.stargazers_count || 0) > (mostStarredRepo.stargazers_count || 0)) {
            mostStarredRepo = repo;
        }

        const language = repo.language || "Unknown";

        if (language !== "Unknown") {
            languageAnalysis[language] = (languageAnalysis[language] || 0) + 1;
        }
    }

    return {
        totalRepo,
        totalStars,
        totalForkedRepos,
        repoCreated: totalRepo - totalForkedRepos,
        mostStarredRepo,
        languageAnalysis
    };
}
