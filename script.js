
let rainfallData = [];
let rainfallChartInstance = null;

// LOAD DATASET
async function loadData() {
    try {
        const response = await fetch("perlis_weather_cleaned.csv");

        if (!response.ok) {
            throw new Error("Dataset could not be loaded.");
        }

        const csvText = await response.text();
        const rows = csvText.trim().split(/\r?\n/);

        const headers = rows[0]
            .replace(/^\uFEFF/, "")
            .split(",")
            .map(header => header.trim());

        rainfallData = rows.slice(1).map(row => {
            const values = row.split(",");
            const item = {};

            headers.forEach((header, index) => {
                item[header] = values[index]?.trim();
            });

            return {
                date: item.date,
                meanTemperature: Number(item.mean_temperature_c),
                humidity: Number(item.humidity_percent),
                rainfall: Number(item.rainfall_mm)
            };
        }).filter(item =>
            item.date &&
            Number.isFinite(item.rainfall)
        );

        calculateRainfall();
        displayData(rainfallData);
        createRainfallChart(rainfallData);

    } catch (error) {
        console.error(error);

        document.getElementById("rainfallTable").innerHTML =
            "<tr><td colspan='4'>Dataset could not be loaded.</td></tr>";
    }
}


// CALCULATE STATISTICS
function calculateRainfall() {
    if (rainfallData.length === 0) return;

    const total = rainfallData.reduce(
        (sum, item) => sum + item.rainfall, 0
    );

    const average = total / rainfallData.length;

    const highest = Math.max(
        ...rainfallData.map(item => item.rainfall)
    );

    const lowest = Math.min(
        ...rainfallData.map(item => item.rainfall)
    );

    document.getElementById("totalRainfall").textContent =
        total.toFixed(2) + " mm";

    document.getElementById("averageRainfall").textContent =
        average.toFixed(2) + " mm";

    document.getElementById("highestRainfall").textContent =
        highest.toFixed(2) + " mm";

    document.getElementById("lowestRainfall").textContent =
        lowest.toFixed(2) + " mm";
}


// DISPLAY TABLE
function displayData(data) {
    const table = document.getElementById("rainfallTable");

    table.innerHTML = "";

    if (data.length === 0) {
        table.innerHTML =
            "<tr><td colspan='4'>No rainfall records found.</td></tr>";
    }

    data.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.date,
            Number.isFinite(item.meanTemperature)
                ? item.meanTemperature.toFixed(2)
                : "N/A",
            Number.isFinite(item.humidity)
                ? item.humidity.toFixed(2)
                : "N/A",
            item.rainfall.toFixed(2)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    document.getElementById("recordCount").textContent =
        "Showing " + data.length + " of " +
        rainfallData.length + " records";
}


// CREATE CHART
function createRainfallChart(data) {
    const ctx = document.getElementById("rainfallChart");

    if (rainfallChartInstance) {
        rainfallChartInstance.destroy();
    }

    rainfallChartInstance = new Chart(ctx, {
        type: "line",

        data: {
            labels: data.map(item => item.date),

            datasets: [{
                label: "Rainfall (mm)",
                data: data.map(item => item.rainfall),
                borderColor: "#0891b2",
                backgroundColor: "rgba(8,145,178,0.2)",
                fill: true,
                tension: 0.3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Rainfall (mm)"
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Date"
                    }
                }
            }
        }
    });
}


// SEARCH AND FILTER
function filterData() {
    const keyword = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const filter = document.getElementById("rainfallFilter").value;

    let filteredData = rainfallData.filter(item => {
        const matchesDate = item.date.toLowerCase().includes(keyword);

        let matchesRainfall = true;

        if (filter === "low") {
            matchesRainfall = item.rainfall < 10;
        }

        else if (filter === "medium") {
            matchesRainfall =
                item.rainfall >= 10 && item.rainfall <= 20;
        }

        else if (filter === "high") {
            matchesRainfall = item.rainfall > 20;
        }

        return matchesDate && matchesRainfall;
    });

    displayData(filteredData);
    createRainfallChart(filteredData);
}


// EVENT LISTENERS
document.getElementById("searchInput")
    .addEventListener("input", filterData);

document.getElementById("rainfallFilter")
    .addEventListener("change", filterData);


// START WEBSITE
loadData();
