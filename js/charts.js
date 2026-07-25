let languageChart = null;
let starsChart = null;

function destroyChart(chart) {
    if (chart) {
        chart.destroy();
    }
}

export function renderLanguageChart(languageAnalysis) {
    destroyChart(languageChart);

    const labels = Object.keys(languageAnalysis);
    const values = Object.values(languageAnalysis);

    if (labels.length === 0) {
        languageChart = null;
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

export function renderStarsChart(repoData) {
    destroyChart(starsChart);

    const topRepos = [...repoData]
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 5);

    if (topRepos.length === 0) {
        starsChart = null;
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

export function clearCharts() {
    destroyChart(languageChart);
    destroyChart(starsChart);
    languageChart = null;
    starsChart = null;
}
