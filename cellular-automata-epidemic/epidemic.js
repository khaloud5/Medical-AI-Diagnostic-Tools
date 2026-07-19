// Cellular Automata Epidemic Predictor (client-side reimplementation)
// Stochastic SIR transition rule on a discrete 2D Moore-neighborhood lattice.
// Mirrors the update rule implemented in EpidemicCA.java in this same folder.

(function () {
    const gridSize = 50;
    const cellSize = 10;
    const canvas = document.getElementById("epidemicCanvas");
    const ctx = canvas.getContext("2d");
    let grid = [];
    let running = false;
    let timer = null;

    const S = 0, I = 1, R = 2;

    function initGrid() {
        grid = [];
        for (let y = 0; y < gridSize; y++) {
            const row = [];
            for (let x = 0; x < gridSize; x++) {
                row.push(S);
            }
            grid.push(row);
        }
        // seed a small cluster of infected cells at the center
        const cx = Math.floor(gridSize / 2), cy = Math.floor(gridSize / 2);
        grid[cy][cx] = I;
        grid[cy][cx + 1] = I;
        grid[cy + 1][cx] = I;
    }

    function drawGrid() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const counts = { S: 0, I: 0, R: 0 };
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                const state = grid[y][x];
                if (state === S) { ctx.fillStyle = "#2ecc71"; counts.S++; }
                else if (state === I) { ctx.fillStyle = "#e74c3c"; counts.I++; }
                else { ctx.fillStyle = "#3498db"; counts.R++; }
                ctx.fillRect(x * cellSize, y * cellSize, cellSize - 1, cellSize - 1);
            }
        }
        document.getElementById('epidemicStats').innerText =
            `Susceptible: ${counts.S} | Infected: ${counts.I} | Recovered: ${counts.R}`;
        return counts;
    }

    function step(betaVal, gammaVal) {
        const newGrid = grid.map(row => row.slice());
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                const state = grid[y][x];
                if (state === S) {
                    let infectedNeighbors = 0;
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            if (dx === 0 && dy === 0) continue;
                            const ny = y + dy, nx = x + dx;
                            if (ny >= 0 && ny < gridSize && nx >= 0 && nx < gridSize) {
                                if (grid[ny][nx] === I) infectedNeighbors++;
                            }
                        }
                    }
                    const infectionChance = 1 - Math.pow(1 - betaVal, infectedNeighbors);
                    if (Math.random() < infectionChance) newGrid[y][x] = I;
                } else if (state === I) {
                    if (Math.random() < gammaVal) newGrid[y][x] = R;
                }
            }
        }
        grid = newGrid;
    }

    function startEpidemic() {
        if (running) return;
        running = true;
        const betaVal = document.getElementById('beta').value / 100;
        const gammaVal = document.getElementById('gamma').value / 100;
        timer = setInterval(() => {
            step(betaVal, gammaVal);
            const counts = drawGrid();
            if (counts.I === 0) {
                clearInterval(timer);
                running = false;
            }
        }, 150);
    }

    function resetEpidemic() {
        clearInterval(timer);
        running = false;
        initGrid();
        drawGrid();
    }

    window.startEpidemic = startEpidemic;
    window.resetEpidemic = resetEpidemic;

    initGrid();
    drawGrid();
})();
