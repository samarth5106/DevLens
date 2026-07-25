function sanitizeText(value) {
    return value || "Not available";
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

export function renderLoadingSkeleton() {
    const profile = document.getElementById("profile");
    const repoStats = document.getElementById("repoStats");
    const language = document.getElementById("languageAnalysis");
    const topRepos = document.getElementById("topRepositories");
    const activity = document.getElementById("activitySummary");
    const deployment = document.getElementById("deployment");

    profile.innerHTML = `
        <div class="panel-skeleton profile-skeleton"></div>
    `;

    repoStats.innerHTML = `
        <div class="stat-item skeleton"></div>
        <div class="stat-item skeleton"></div>
        <div class="stat-item skeleton"></div>
        <div class="stat-item skeleton"></div>
        <div class="stat-item skeleton"></div>
        <div class="stat-item skeleton"></div>
    `;

    language.innerHTML = `
        <div class="panel-skeleton"></div>
    `;

    topRepos.innerHTML = `
        <div class="panel-skeleton"></div>
    `;

    activity.innerHTML = `
        <div class="panel-skeleton"></div>
    `;

    deployment.innerHTML = `
        <div class="panel-skeleton"></div>
    `;
}

export function renderProfile(userData) {
    const profile = document.getElementById("profile");

    profile.innerHTML = `
        <div class="profile-content">
            <img src="${sanitizeText(userData.avatar_url)}" alt="${sanitizeText(userData.login)} profile picture">
            <div class="profile-details">
                <h2>${sanitizeText(userData.name)}</h2>
                <p class="profile-login">@${sanitizeText(userData.login)}</p>
                <p class="profile-bio">${sanitizeText(userData.bio)}</p>
                <div class="profile-meta">
                    <span>Followers: ${userData.followers ?? 0}</span>
                    <span>Following: ${userData.following ?? 0}</span>
                    <span>Repos: ${userData.public_repos ?? 0}</span>
                    <span>Location: ${sanitizeText(userData.location)}</span>
                </div>
                <a class="profile-button" href="https://github.com/${sanitizeText(userData.login)}" target="_blank" rel="noopener noreferrer">View GitHub Profile</a>
            </div>
        </div>
    `;
}

export function renderRepositoryStats(stats, profile = {}) {
    const repoStats = document.getElementById("repoStats");

    repoStats.innerHTML = `
        <div class="stat-item"><span>Total Repositories</span><strong>${stats.totalRepo}</strong></div>
        <div class="stat-item"><span>Total Stars</span><strong>⭐ ${stats.totalStars}</strong></div>
        <div class="stat-item"><span>Followers</span><strong>${profile.followers ?? "-"}</strong></div>
        <div class="stat-item"><span>Following</span><strong>${profile.following ?? "-"}</strong></div>
        <div class="stat-item"><span>Original Repositories</span><strong>${stats.repoCreated}</strong></div>
        <div class="stat-item"><span>Forked Repositories</span><strong>${stats.totalForkedRepos}</strong></div>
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
        const pill = document.createElement("span");
        pill.className = "language-pill";
        pill.textContent = `${language} · ${count}`;
        listContainer.appendChild(pill);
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
        const card = document.createElement("article");
        card.className = "repo-card";

        card.innerHTML = `
            <div class="repo-card-header">
                <a href="${sanitizeText(repo.html_url)}" target="_blank" rel="noopener noreferrer">${sanitizeText(repo.name)}</a>
                <div class="repo-card-stats">
                    <span>⭐ ${repo.stargazers_count || 0}</span>
                    <span>🔀 ${repo.forks_count || 0}</span>
                </div>
            </div>
            <p class="repo-card-description">${sanitizeText(repo.description)}</p>
            <div class="repo-card-meta">
                <span>${sanitizeText(repo.language)}</span>
                <span>Updated ${new Date(repo.updated_at).toLocaleDateString()}</span>
            </div>
            ${repo.homepage ? `<a class="repo-card-homepage" href="${sanitizeText(repo.homepage)}" target="_blank" rel="noopener noreferrer">Visit homepage</a>` : ""}
        `;

        if (Array.isArray(repo.topics) && repo.topics.length > 0) {
            const topics = document.createElement("div");
            topics.className = "repo-card-topics";
            for (const topic of repo.topics) {
                const pill = document.createElement("span");
                pill.className = "topic-pill";
                pill.textContent = topic;
                topics.appendChild(pill);
            }
            card.appendChild(topics);
        }

        listContainer.appendChild(card);
    }

    topRepos.appendChild(listContainer);
}

export function renderActivitySummary(activity) {
    const activityDiv = document.getElementById("activitySummary");

    if (!activity) {
        activityDiv.innerHTML = `
            <h2>📅 Activity Summary</h2>
            <p>No activity data is available for this user.</p>
        `;
        return;
    }

    activityDiv.innerHTML = `
        <h2>📅 Activity Summary</h2>
        <div class="activity-item"><span>Last Active Repository</span><strong>${sanitizeText(activity.lastActiveRepo.name)}</strong></div>
        <div class="activity-item"><span>Last Push</span><strong>${new Date(activity.lastActiveRepo.pushed_at).toLocaleDateString()}</strong></div>
        <div class="activity-item"><span>Newest Repository</span><strong>${sanitizeText(activity.newestRepo.name)}</strong></div>
        <div class="activity-item"><span>Created On</span><strong>${new Date(activity.newestRepo.created_at).toLocaleDateString()}</strong></div>
        <div class="activity-item"><span>Oldest Repository</span><strong>${sanitizeText(activity.oldestRepo.name)}</strong></div>
        <div class="activity-item"><span>Created On</span><strong>${new Date(activity.oldestRepo.created_at).toLocaleDateString()}</strong></div>
    `;
}

export function renderDeployment(deploymentData) {
    const deployment = document.getElementById("deployment");

    deployment.innerHTML = `
        <h2>🚀 Deployment</h2>
        <div class="deployment-list">
            <p><strong>Confirmed Deployed Projects:</strong> ${deploymentData.deployedCount}</p>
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
