import { fetchProfile, fetchRepositories } from "./githubApi.js";
import { analyzeActivity, analyzeDeployment, analyzeRepositories } from "./analytics.js";
import { renderLanguageChart, renderStarsChart, clearCharts } from "./charts.js";
import { setLoading, setMessage, resetDashboard, renderLoadingSkeleton, renderProfile, renderRepositoryStats, renderLanguageAnalysis, renderTopRepositories, renderActivitySummary, renderDeployment } from "./ui.js";

const button = document.getElementById("btn");
const messageElement = document.getElementById("message");

function getFriendlyErrorMessage(error) {
    if (!error || !error.message) {
        return "Unable to load GitHub data. Please try again.";
    }

    const message = error.message.toLowerCase();

    if (message.includes("not found")) {
        return "GitHub user not found. Please check the username and try again.";
    }

    if (message.includes("rate limit")) {
        return "GitHub rate limit exceeded. Please wait a few minutes and try again.";
    }

    if (message.includes("failed to fetch") || message.includes("networkerror") || error.name === "TypeError") {
        return "Network error. Please check your connection and try again.";
    }

    return error.message;
}

async function handleAnalyzeClick() {
    const usernameInput = document.getElementById("username");
    const githubUser = usernameInput.value.trim();

    if (githubUser === "") {
        setMessage(messageElement, "Please enter a GitHub username before continuing.", "error");
        return;
    }

    resetDashboard();
    clearCharts();
    setLoading(button, messageElement, true);
    renderLoadingSkeleton();

    try {
        const [userData, repoData] = await Promise.all([
            fetchProfile(githubUser),
            fetchRepositories(githubUser)
        ]);

        renderProfile(userData);

        const stats = analyzeRepositories(repoData);
        renderRepositoryStats(stats, userData);
        renderLanguageAnalysis(stats.languageAnalysis);
        renderTopRepositories(repoData);

        const activity = analyzeActivity(repoData);
        renderActivitySummary(activity);

        const deploymentData = analyzeDeployment(repoData, githubUser);
        renderDeployment(deploymentData);

        renderLanguageChart(stats.languageAnalysis);
        renderStarsChart(repoData);

        setMessage(messageElement, "Profile loaded successfully.", "success");
    } catch (error) {
        setMessage(messageElement, getFriendlyErrorMessage(error), "error");
        resetDashboard();
        clearCharts();
    } finally {
        setLoading(button, messageElement, false);
    }
}

button.addEventListener("click", handleAnalyzeClick);
