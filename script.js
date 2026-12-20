
let rainfallData = [];
let rainfallChartInstance = null;

// Load CSV dataset
async function loadData() {
    try {
        const response = await fetch("perlis_weather_cleaned.csv");

        if (!response.ok) {
            throw new Error("Dataset could not be loaded.");
        }

        const csvText = await response.text();
        const rows = csvText.trim().split(/\r?\n/);

        const headers = rows[0].split(",").map(h => h.trim());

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

// Calculate rainfall statistics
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

// Display dataset in table
function displayData(data) {

    const table = document.getElementById("rainfallTable");

    table.innerHTML = "";

    data.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.date,
            item.meanTemperature.toFixed(2),
            item.humidity.toFixed(2),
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

// Create rainfall line chart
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

// Search by date
document.getElementById("searchInput").addEventListener("input", filterData);

// Filter by rainfall amount
document.getElementById("rainfallFilter").addEventListener("change", filterData);

function filterData() {

    const keyword = document.getElementById("searchInput")
        .value.toLowerCase();

    const filter = document.getElementById("rainfallFilter").value;

    let filteredData = rainfallData.filter(item =>
        item.date.toLowerCase().includes(keyword)
    );

    if (filter === "low") {
        filteredData = filteredData.filter(item =>
            item.rainfall < 10
        );
    }

    else if (filter === "medium") {
        filteredData = filteredData.filter(item =>
            item.rainfall >= 10 && item.rainfall <= 30
        );
    }

    else if (filter === "high") {
        filteredData = filteredData.filter(item =>
            item.rainfall > 30
        );
    }

    displayData(filteredData);
    createRainfallChart(filteredData);
}

// Start application
loadData();
