let languageChart = null;
let starsChart = null;
const button = document.getElementById("btn");
const messageElement = document.getElementById("message");

function setMessage(text, type = "info") {
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
}

function clearMessage() {
    messageElement.textContent = "";
    messageElement.className = "message";
}

function setLoading(isLoading) {
    button.disabled = isLoading;
    if (isLoading) {
        setMessage("Loading GitHub data… please wait.", "info");
    } else {
        clearMessage();
    }
}

function sanitizeText(value) {
    return value || "Not available";
}

async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        let errorText = response.statusText;

        try {
            const data = await response.json();
            if (data && data.message) {
                errorText = data.message;
            }
        } catch (err) {
            // ignore parse errors
        }

        throw new Error(errorText || "GitHub request failed");
    }

    return response.json();
}

async function fetchProfile(username) {
    return fetchJson(`https://api.github.com/users/${username}`);
}

async function fetchRepositories(username) {
    const perPage = 100;
    let page = 1;
    let allRepos = [];

    while (true) {
        const repos = await fetchJson(`https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}`);

        if (!Array.isArray(repos)) {
            throw new Error("Unexpected repository response from GitHub");
        }

        allRepos = allRepos.concat(repos);

        if (repos.length < perPage || page >= 10) {
            break;
        }

        page += 1;
    }

    return allRepos;
}

function renderLanguageChart(languageAnalysis) {
    const labels = Object.keys(languageAnalysis);
    const values = Object.values(languageAnalysis);

    if (languageChart) {
        languageChart.destroy();
        languageChart = null;
    }

    if (labels.length === 0) {
        return;
    }

    languageChart = new Chart(document.getElementById("languageChart"), {
        type: "pie",
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#4338ca",
                    "#2563eb",
                    "#4f46e5",
                    "#0ea5e9",
                    "#14b8a6",
                    "#22c55e",
                    "#eab308",
                    "#f97316",
                    "#ec4899",
                    "#f43f5e"
                ]
            }]
        }
    });
}

function renderStarsChart(repoData) {
    const sortedRepos = [...repoData].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    const topRepos = sortedRepos.slice(0, 5);

    if (starsChart) {
        starsChart.destroy();
        starsChart = null;
    }

    if (topRepos.length === 0) {
        return;
    }

    starsChart = new Chart(document.getElementById("starsChart"), {
        type: "bar",
        data: {
            labels: topRepos.map(repo => repo.name),
            datasets: [{
                label: "Stars",
                data: topRepos.map(repo => repo.stargazers_count || 0),
                backgroundColor: "#4338ca"
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

function renderProfile(userData) {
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

function analyzeActivity(repoData) {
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

    return {
        lastActiveRepo,
        newestRepo,
        oldestRepo
    };
}

function analyzeDeployment(repoData, username) {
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

        if (repo.description) {
            const desc = repo.description.toLowerCase();

            if (desc.includes("vercel")) {
                deployedProjects.push({ name: repo.name, platform: "Vercel", url: "Mentioned in description" });
            } else if (desc.includes("netlify")) {
                deployedProjects.push({ name: repo.name, platform: "Netlify", url: "Mentioned in description" });
            } else if (desc.includes("render")) {
                deployedProjects.push({ name: repo.name, platform: "Render", url: "Mentioned in description" });
            } else if (desc.includes("railway")) {
                deployedProjects.push({ name: repo.name, platform: "Railway", url: "Mentioned in description" });
            }
        }
    }

    return {
        deployedCount: deployedProjects.length,
        deployedProjects
    };
}

function renderDeployment(deploymentData) {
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

        deploymentData.deployedProjects.forEach(project => {
            deployment.innerHTML += `
                <div class="deployment-list">
                    <p><strong>${sanitizeText(project.name)}</strong></p>
                    <p><a href="${sanitizeText(project.url)}" target="_blank" rel="noopener noreferrer">${sanitizeText(project.url)}</a></p>
                </div>
            `;
        });
    } else {
        deployment.innerHTML += `<p>No deployed projects detected.</p>`;
    }
}

function analyzeRepositories(repoData) {
    const totalRepo = Array.isArray(repoData) ? repoData.length : 0;
    let totalStars = 0;
    let totalForkedRepos = 0;
    const languageAnalysis = {};
    let mostStarredRepo = null;

    if (totalRepo > 0) {
        mostStarredRepo = repoData[0];
    }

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

function renderRepositoryStats(stats) {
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

function renderLanguageAnalysis(languageAnalysis) {
    const languageDiv = document.getElementById("languageAnalysis");
    languageDiv.innerHTML = `<h2>🧩 Tech Stack</h2>`;

    if (!languageAnalysis || Object.keys(languageAnalysis).length === 0) {
        languageDiv.innerHTML += `<p>No language data available.</p>`;
        return;
    }

    languageDiv.innerHTML += `<div class="language-list"></div>`;
    const listContainer = languageDiv.querySelector(".language-list");

    for (const language in languageAnalysis) {
        const item = document.createElement("p");
        item.textContent = `${language}: ${languageAnalysis[language]}`;
        listContainer.appendChild(item);
    }
}

function renderTopRepositories(repoData) {
    const topRepos = document.getElementById("topRepositories");
    topRepos.innerHTML = `<h2>🏆 Top Repositories</h2>`;

    if (!Array.isArray(repoData) || repoData.length === 0) {
        topRepos.innerHTML += `<p>No repositories available.</p>`;
        return;
    }

    const sortedRepos = [...repoData].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    const listContainer = document.createElement("div");
    listContainer.className = "top-repos-list";

    sortedRepos.slice(0, 5).forEach(repo => {
        const item = document.createElement("p");
        item.textContent = `${repo.name} ⭐ ${repo.stargazers_count || 0}`;
        listContainer.appendChild(item);
    });

    topRepos.appendChild(listContainer);
}

function renderActivitySummary(activity) {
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

function resetDashboard() {
    document.getElementById("profile").innerHTML = "";
    document.getElementById("repoStats").innerHTML = "";
    document.getElementById("languageAnalysis").innerHTML = "";
    document.getElementById("topRepositories").innerHTML = "";
    document.getElementById("activitySummary").innerHTML = "";
    document.getElementById("deployment").innerHTML = "";

    if (languageChart) {
        languageChart.destroy();
        languageChart = null;
    }

    if (starsChart) {
        starsChart.destroy();
        starsChart = null;
    }
}

button.addEventListener("click", async () => {
    const githubUser = document.getElementById("username").value.trim();

    if (githubUser === "") {
        setMessage("Please enter a GitHub username before continuing.", "error");
        return;
    }

    resetDashboard();
    setLoading(true);

    try {
        const userData = await fetchProfile(githubUser);
        const repoData = await fetchRepositories(githubUser);

        renderProfile(userData);

        const stats = analyzeRepositories(repoData);
        renderRepositoryStats(stats);
        renderLanguageAnalysis(stats.languageAnalysis);
        renderTopRepositories(repoData);

        const activity = analyzeActivity(repoData);
        renderActivitySummary(activity);

        const deploymentData = analyzeDeployment(repoData, githubUser);
        renderDeployment(deploymentData);

        renderLanguageChart(stats.languageAnalysis);
        renderStarsChart(repoData);

        if (!Array.isArray(repoData) || repoData.length === 0) {
            setMessage("This user has no public repositories to analyze.", "info");
        } else {
            setMessage("Profile loaded successfully.", "success");
        }
    } catch (error) {
        setMessage(error.message || "Unable to load GitHub data.", "error");
        resetDashboard();
    } finally {
        setLoading(false);
    }
});
