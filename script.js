
let rainfallData = [];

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
                rainfall: Number(item.rainfall_mm),
                humidity: Number(item.humidity_percent),
                precipitationHours: Number(item.precipitation_hours)
            };
        }).filter(item =>
            item.date &&
            Number.isFinite(item.rainfall)
        );

        displayData(rainfallData);
        calculateRainfall();

    } catch (error) {
        console.error(error);

        document.getElementById("rainfallTable").innerHTML =
            "<tr><td colspan='3'>Dataset could not be loaded.</td></tr>";
    }
}

// Display rainfall records
function displayData(data) {
    const table = document.getElementById("rainfallTable");

    table.innerHTML = "";

    data.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.date,
            item.meanTemperature + " °C",
            item.rainfall + " mm"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

// Calculate total and average rainfall
function calculateRainfall() {
    const total = rainfallData.reduce(
        (sum, item) => sum + item.rainfall, 0
    );

    const average = rainfallData.length > 0
        ? total / rainfallData.length
        : 0;

    document.getElementById("totalRainfall").textContent =
        total.toFixed(2) + " mm";

    document.getElementById("averageRainfall").textContent =
        average.toFixed(2) + " mm";
}

// Search by date
document.getElementById("searchInput").addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filteredData = rainfallData.filter(item =>
        item.date.toLowerCase().includes(keyword)
    );

    displayData(filteredData);
});

// Load dataset
loadData();
