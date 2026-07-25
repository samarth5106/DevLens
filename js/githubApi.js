const GITHUB_PER_PAGE = 100;
const MAX_PAGES = 10;

async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        let errorText = response.statusText;

        try {
            const data = await response.json();
            if (data && data.message) {
                errorText = data.message;
            }
        } catch (error) {
            // ignore parse errors
        }

        throw new Error(errorText || "GitHub request failed");
    }

    return response.json();
}

export async function fetchProfile(username) {
    return fetchJson(`https://api.github.com/users/${username}`);
}

export async function fetchRepositories(username) {
    let page = 1;
    const allRepos = [];

    while (page <= MAX_PAGES) {
        const repos = await fetchJson(`https://api.github.com/users/${username}/repos?per_page=${GITHUB_PER_PAGE}&page=${page}`);

        if (!Array.isArray(repos)) {
            throw new Error("Unexpected repository response from GitHub");
        }

        if (repos.length === 0) {
            break;
        }

        allRepos.push(...repos);

        if (repos.length < GITHUB_PER_PAGE) {
            break;
        }

        page += 1;
    }

    return allRepos;
}
