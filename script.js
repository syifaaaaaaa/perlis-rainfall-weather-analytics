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

    const rainyDays = rainfallData
        .map(item => item.rainfall)
        .filter(value => value > 0);

    const lowest = rainyDays.length ? Math.min(...rainyDays) : 0;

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
        type: "bar",

        data: {
            labels: data.map(item => {
                const [year, month, day] = toISO(item.date).split("-");
                return day + "/" + month + "/" + year.slice(2);
            }),

            datasets: [{
                label: "Rainfall (mm)",
                data: data.map(item => item.rainfall),
                backgroundColor: data.map(item => {
                    if (item.rainfall < 10) return "#e6a524";   // low
                    if (item.rainfall <= 20) return "#02ff2c";  // medium
                    return "#de07a1";                           // high
                })
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        font: { size: 16, weight: "bold" }
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Rainfall (mm)",
                        font: { size: 14, weight: "bold" }
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Date",
                        font: { size: 14, weight: "bold" }
                    },
                    ticks: {
                        maxTicksLimit: 10,
                        maxRotation: 0
                    }
                }
            }
        }
    });
}


// SEARCH AND FILTER
// Tukar date jadi format 2024-01-31 supaya boleh compare
function toISO(text) {
    const parts = text.split(" ")[0].split(/[-\/]/);
    if (parts[0].length !== 4) parts.reverse(); // 31/01/2024
    const [year, month, day] = parts;
    return year + "-" + month.padStart(2, "0") + "-" + day.padStart(2, "0");
}

// SEARCH AND FILTER
function filterData() {
    const start = document.getElementById("startDate").value;
    const end = document.getElementById("endDate").value;

    const ticked = [...document.querySelectorAll("#filterPanel input:checked")]
        .map(box => box.value);

    const filteredData = rainfallData.filter(item => {
        let level = "medium";
        if (item.rainfall < 10) level = "low";
        else if (item.rainfall > 20) level = "high";

        const date = toISO(item.date);
        const afterStart = !start || date >= start;
        const beforeEnd = !end || date <= end;
        const matchesRainfall = ticked.length === 0 || ticked.includes(level);

        return afterStart && beforeEnd && matchesRainfall;
    });

    displayData(filteredData);
    createRainfallChart(filteredData);
}

// EVENT LISTENERS
document.getElementById("startDate")
    .addEventListener("change", filterData);

document.getElementById("endDate")
    .addEventListener("change", filterData);

document.getElementById("filterButton")
    .addEventListener("click", () => {
        const panel = document.getElementById("filterPanel");
        panel.hidden = !panel.hidden;
    });

document.getElementById("filterPanel")
    .addEventListener("change", filterData);

// START WEBSITE
loadData();

// EVENT LISTENERS
document.getElementById("searchInput")
    .addEventListener("input", filterData);

document.getElementById("filterButton")
    .addEventListener("click", () => {
        const panel = document.getElementById("filterPanel");
        panel.hidden = !panel.hidden;
    });

document.getElementById("filterPanel")
    .addEventListener("change", filterData);

// START WEBSITE
loadData();


// EVENT LISTENERS
document.getElementById("searchInput")
    .addEventListener("input", filterData);

document.getElementById("rainfallFilter")
    .addEventListener("change", filterData);





// START WEBSITE
loadData();
