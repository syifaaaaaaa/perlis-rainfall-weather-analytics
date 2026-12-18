
let rainfallData = [];

async function loadData() {
    try {
        const response = await fetch("data.csv");

        if (!response.ok) {
            throw new Error("Dataset could not be loaded.");
        }

        const csvText = await response.text();
        const rows = csvText.trim().split(/\r?\n/);

        const headers = rows[0].split(",").map(h => h.trim());

        rainfallData = rows.slice(1).map(row => {
            const values = row.split(",");

            return {
                date: values[headers.indexOf("Date")]?.trim(),
                location: values[headers.indexOf("Location")]?.trim(),
                rainfall: Number(values[headers.indexOf("Rainfall")])
            };
        }).filter(item =>
            item.date &&
            item.location &&
            Number.isFinite(item.rainfall)
        );

        displayData(rainfallData);
        calculateRainfall();

    } catch (error) {
        console.error(error);
        document.getElementById("rainfallTable").innerHTML =
            "<tr><td colspan='3'>Dataset not available yet.</td></tr>";
    }
}

// Display rainfall data
function displayData(data) {
    const table = document.getElementById("rainfallTable");

    table.innerHTML = "";

    data.forEach(item => {
        const row = document.createElement("tr");

        [item.date, item.location, item.rainfall + " mm"]
            .forEach(value => {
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

// Search rainfall by location
document.getElementById("searchInput").addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filteredData = rainfallData.filter(item =>
        item.location.toLowerCase().includes(keyword)
    );

    displayData(filteredData);
});

// Load dataset when page opens
loadData();

