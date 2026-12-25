let processCount = 0;

// Add a new process
function addProcess() {
    processCount++;

    const table = document.getElementById("processTable");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>P${processCount}</td>
        <td>
            <input type="number" class="arrival"
                   min="0" value="0">
        </td>
        <td>
            <input type="number" class="burst"
                   min="1" value="5">
        </td>
        <td>
            <button onclick="this.closest('tr').remove()">
                Delete
            </button>
        </td>
    `;

    table.appendChild(row);
}

// Clear all processes
function clearProcesses() {
    document.getElementById("processTable").innerHTML = "";
    document.getElementById("resultTable").innerHTML = "";
    document.getElementById("averages").innerHTML = "";
    document.getElementById("ganttChart").innerHTML =
        "Run the simulator to view the Gantt chart.";

    processCount = 0;
}

// Calculate scheduling
function calculate() {

    const rows = document.querySelectorAll("#processTable tr");

    if (rows.length === 0) {
        alert("Please add at least one process!");
        return;
    }

    let processes = [];

    rows.forEach((row, index) => {

        const arrival = Number(row.querySelector(".arrival").value);
        const burst = Number(row.querySelector(".burst").value);

        if (
            row.querySelector(".arrival").value === "" ||
            row.querySelector(".burst").value === "" ||
            !Number.isInteger(arrival) ||
            !Number.isInteger(burst) ||
            arrival < 0 ||
            burst <= 0
        ) {
            processes = [];
            return;
        }

        processes.push({
            id: row.cells[0].textContent,
            arrival: arrival,
            burst: burst,
            order: index
        });
    });

    if (processes.length !== rows.length) {
        alert("Enter valid whole numbers. Arrival must be 0 or more and burst must be greater than 0.");
        return;
    }

    const algorithm = document.getElementById("algorithm").value;

    let remaining = [...processes];
    let schedule = [];
    let currentTime = 0;

    // Run scheduling algorithm
    while (remaining.length > 0) {

        let available = remaining.filter(
            p => p.arrival <= currentTime
        );

        // If no process has arrived, CPU remains idle
        if (available.length === 0) {

            let nextArrival = Math.min(
                ...remaining.map(p => p.arrival)
            );

            schedule.push({
                id: "Idle",
                start: currentTime,
                end: nextArrival,
                idle: true
            });

            currentTime = nextArrival;
            continue;
        }

        let selected;

        if (algorithm === "fcfs") {

            selected = available.sort(
                (a, b) =>
                    a.arrival - b.arrival ||
                    a.order - b.order
            )[0];

        } else {

            selected = available.sort(
                (a, b) =>
                    a.burst - b.burst ||
                    a.arrival - b.arrival ||
                    a.order - b.order
            )[0];
        }

        let startTime = currentTime;

        currentTime += selected.burst;

        selected.completion = currentTime;

        selected.turnaround =
            selected.completion - selected.arrival;

        selected.waiting =
            selected.turnaround - selected.burst;

        schedule.push({
            id: selected.id,
            start: startTime,
            end: currentTime,
            idle: false
        });

        remaining = remaining.filter(
            p => p !== selected
        );
    }

    displayResults(processes);
    displayGantt(schedule);
}

// Display calculation results
function displayResults(processes) {

    const table = document.getElementById("resultTable");

    table.innerHTML = "";

    let totalWaiting = 0;
    let totalTurnaround = 0;

    processes.forEach(p => {

        totalWaiting += p.waiting;
        totalTurnaround += p.turnaround;

        const row = document.createElement("tr");

        [
            p.id,
            p.arrival,
            p.burst,
            p.completion,
            p.turnaround,
            p.waiting
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        table.appendChild(row);
    });

    const averageWaiting = totalWaiting / processes.length;
    const averageTurnaround =
        totalTurnaround / processes.length;

    document.getElementById("averages").innerHTML = `
        Average Waiting Time: ${averageWaiting.toFixed(2)}
        <br>
        Average Turnaround Time: ${averageTurnaround.toFixed(2)}
    `;
}

// Display Gantt chart
function displayGantt(schedule) {

    const chart = document.getElementById("ganttChart");

    chart.innerHTML = "";

    schedule.forEach(item => {

        const block = document.createElement("div");

        block.className = "gantt-block";

        if (item.id === "Idle") {
            block.style.background = "#888";
        }

        block.style.flex =
            `${item.end - item.start} 1 0px`;

        const name = document.createElement("strong");
        name.textContent = item.id;

        const time = document.createElement("span");
        time.textContent =
            item.start + " - " + item.end;

        block.appendChild(name);
        block.appendChild(time);

        chart.appendChild(block);
    });
}

// Add four sample processes when the page opens
addProcess();
addProcess();
addProcess();
addProcess();