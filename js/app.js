import { fetchProfile, fetchRepositories } from "./githubApi.js";
import { analyzeActivity, analyzeDeployment, analyzeRepositories } from "./analytics.js";
import { renderLanguageChart, renderStarsChart, clearCharts } from "./charts.js";
import { setLoading, setMessage, resetDashboard, renderProfile, renderRepositoryStats, renderLanguageAnalysis, renderTopRepositories, renderActivitySummary, renderDeployment } from "./ui.js";

const button = document.getElementById("btn");
const messageElement = document.getElementById("message");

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

    try {
        const [userData, repoData] = await Promise.all([
            fetchProfile(githubUser),
            fetchRepositories(githubUser)
        ]);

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
            setMessage(messageElement, "This user has no public repositories to analyze.", "info");
        } else {
            setMessage(messageElement, "Profile loaded successfully.", "success");
        }
    } catch (error) {
        setMessage(messageElement, error.message || "Unable to load GitHub data.", "error");
        resetDashboard();
        clearCharts();
    } finally {
        setLoading(button, messageElement, false);
    }
}

button.addEventListener("click", handleAnalyzeClick);
