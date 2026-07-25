function sanitizeText(value) {
    return value || "Not available";
}

function createTextElement(text) {
    const element = document.createElement("p");
    element.textContent = text;
    return element;
}

export function setMessage(messageElement, text, type = "info") {
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
}

export function clearMessage(messageElement) {
    messageElement.textContent = "";
    messageElement.className = "message";
}

export function setLoading(button, messageElement, isLoading) {
    button.disabled = isLoading;

    if (isLoading) {
        setMessage(messageElement, "Loading GitHub data… please wait.", "info");
    }
}

export function renderProfile(userData) {
    const profile = document.getElementById("profile");

    profile.innerHTML = `
        <img src="${sanitizeText(userData.avatar_url)}" alt="${sanitizeText(userData.login)} profile picture">
        <h2>${sanitizeText(userData.name)}</h2>
        <p>@${sanitizeText(userData.login)}</p>
        <p>${sanitizeText(userData.bio)}</p>
        <p><strong>Followers:</strong> ${userData.followers ?? 0}</p>
        <p><strong>Following:</strong> ${userData.following ?? 0}</p>
        <p><strong>Repositories:</strong> ${userData.public_repos ?? 0}</p>
        <p><strong>Location:</strong> ${sanitizeText(userData.location)}</p>
    `;
}

export function renderRepositoryStats(stats) {
    const repoStats = document.getElementById("repoStats");

    repoStats.innerHTML = `
        <div class="stats-card">
            <h2>📁 Repository Statistics</h2>
            <div class="stat-item"><span>Total Repositories</span><strong>${stats.totalRepo}</strong></div>
            <div class="stat-item"><span>Original Repositories</span><strong>${stats.repoCreated}</strong></div>
            <div class="stat-item"><span>Forked Repositories</span><strong>${stats.totalForkedRepos}</strong></div>
            <div class="stat-item"><span>Total Stars</span><strong>⭐ ${stats.totalStars}</strong></div>
            <div class="stat-item"><span>Most Starred Repository</span><strong>${sanitizeText(stats.mostStarredRepo?.name)}</strong></div>
            <div class="stat-item"><span>Stars on Top Repository</span><strong>⭐ ${stats.mostStarredRepo?.stargazers_count ?? 0}</strong></div>
        </div>
    `;
}

export function renderLanguageAnalysis(languageAnalysis) {
    const languageDiv = document.getElementById("languageAnalysis");
    languageDiv.innerHTML = `<h2>🧩 Tech Stack</h2>`;

    if (!languageAnalysis || Object.keys(languageAnalysis).length === 0) {
        languageDiv.innerHTML += `<p>No language data available.</p>`;
        return;
    }

    const listContainer = document.createElement("div");
    listContainer.className = "language-list";

    for (const language in languageAnalysis) {
        const count = languageAnalysis[language];
        listContainer.appendChild(createTextElement(`${language}: ${count}`));
    }

    languageDiv.appendChild(listContainer);
}

export function renderTopRepositories(repoData) {
    const topRepos = document.getElementById("topRepositories");
    topRepos.innerHTML = `<h2>🏆 Top Repositories</h2>`;

    if (!Array.isArray(repoData) || repoData.length === 0) {
        topRepos.innerHTML += `<p>No repositories available.</p>`;
        return;
    }

    const sortedRepos = [...repoData].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    const listContainer = document.createElement("div");
    listContainer.className = "top-repos-list";

    for (const repo of sortedRepos.slice(0, 5)) {
        listContainer.appendChild(createTextElement(`${repo.name} ⭐ ${repo.stargazers_count || 0}`));
    }

    topRepos.appendChild(listContainer);
}

export function renderActivitySummary(activity) {
    const activityDiv = document.getElementById("activitySummary");

    if (!activity) {
        activityDiv.innerHTML = `
            <div class="activity-card">
                <h2>📅 Activity Summary</h2>
                <p>No activity data is available for this user.</p>
            </div>
        `;
        return;
    }

    activityDiv.innerHTML = `
        <div class="activity-card">
            <h2>📅 Activity Summary</h2>
            <div class="activity-item"><span>Last Active Repository</span><strong>${sanitizeText(activity.lastActiveRepo.name)}</strong></div>
            <div class="activity-item"><span>Last Push</span><strong>${new Date(activity.lastActiveRepo.pushed_at).toLocaleDateString()}</strong></div>
            <div class="activity-item"><span>Newest Repository</span><strong>${sanitizeText(activity.newestRepo.name)}</strong></div>
            <div class="activity-item"><span>Created On</span><strong>${new Date(activity.newestRepo.created_at).toLocaleDateString()}</strong></div>
            <div class="activity-item"><span>Oldest Repository</span><strong>${sanitizeText(activity.oldestRepo.name)}</strong></div>
            <div class="activity-item"><span>Created On</span><strong>${new Date(activity.oldestRepo.created_at).toLocaleDateString()}</strong></div>
        </div>
    `;
}

export function renderDeployment(deploymentData) {
    const deployment = document.getElementById("deployment");

    deployment.innerHTML = `
        <div class="deployment-card">
            <h2>🚀 Deployment</h2>
            <div class="deployment-list">
                <p><strong>Confirmed Deployed Projects:</strong> ${deploymentData.deployedCount}</p>
            </div>
        </div>
    `;

    if (deploymentData.deployedCount > 0) {
        deployment.innerHTML += `<h3>Projects</h3>`;

        for (const project of deploymentData.deployedProjects) {
            deployment.innerHTML += `
                <div class="deployment-list">
                    <p><strong>${sanitizeText(project.name)}</strong></p>
                    <p><a href="${sanitizeText(project.url)}" target="_blank" rel="noopener noreferrer">${sanitizeText(project.url)}</a></p>
                </div>
            `;
        }
    } else {
        deployment.innerHTML += `<p>No deployed projects detected.</p>`;
    }
}

export function resetDashboard() {
    const sections = [
        "profile",
        "repoStats",
        "languageAnalysis",
        "topRepositories",
        "activitySummary",
        "deployment"
    ];

    for (const id of sections) {
        document.getElementById(id).innerHTML = "";
    }
}
