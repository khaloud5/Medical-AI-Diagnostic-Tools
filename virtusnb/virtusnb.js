// VirtuSNB — Lymphatic Pressure-Flow Numerical Solver (client-side)
// Mirrors the solver implemented in VirtuSNBSolver.java in this same folder.
//
// Network topology (fixed): 0=Tumor(source), 1=NodeA, 2=NodeB,
//                            3=Sentinel1(sink), 4=Sentinel2(sink)

(function () {
    const edgeDefs = [
        { from: 0, to: 1, id: 'r-t-a',  label: 'Tumor → Node A',              def: 1.0 },
        { from: 0, to: 2, id: 'r-t-b',  label: 'Tumor → Node B',              def: 1.5 },
        { from: 1, to: 2, id: 'r-a-b',  label: 'Node A ↔ Node B (cross-link)', def: 3.0 },
        { from: 1, to: 3, id: 'r-a-s1', label: 'Node A → Sentinel 1',         def: 1.0 },
        { from: 2, to: 4, id: 'r-b-s2', label: 'Node B → Sentinel 2',         def: 1.0 }
    ];
    const nodePos = {
        0: { x: 200, y: 30,  label: 'Tumor' },
        1: { x: 100, y: 150, label: 'Node A' },
        2: { x: 300, y: 150, label: 'Node B' },
        3: { x: 100, y: 280, label: 'Sentinel 1' },
        4: { x: 300, y: 280, label: 'Sentinel 2' }
    };

    function buildInputsUI() {
        const container = document.getElementById('vsnb-resistance-inputs');
        edgeDefs.forEach(e => {
            const wrap = document.createElement('div');
            wrap.innerHTML = `<label>${e.label} (R):</label>
                <input type="number" id="${e.id}" value="${e.def}" step="0.1" min="0.01">`;
            container.appendChild(wrap);
        });
    }

    // Solve linear system Ax = b via Gauss-Jordan elimination with partial pivoting.
    function gaussJordan(A, b) {
        const n = b.length;
        const M = A.map((row, i) => row.concat([b[i]]));
        for (let col = 0; col < n; col++) {
            let pivotRow = col;
            for (let r = col; r < n; r++) {
                if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
            }
            [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
            const pivot = M[col][col];
            if (Math.abs(pivot) < 1e-12) continue;
            for (let c = col; c <= n; c++) M[col][c] /= pivot;
            for (let r = 0; r < n; r++) {
                if (r === col) continue;
                const factor = M[r][col];
                for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
            }
        }
        return M.map(row => row[n]);
    }

    function solveVirtuSNB() {
        const P0 = parseFloat(document.getElementById('vsnb-p0').value);
        const R = {};
        edgeDefs.forEach(e => { R[e.id] = parseFloat(document.getElementById(e.id).value); });

        if (isNaN(P0) || edgeDefs.some(e => isNaN(R[e.id]) || R[e.id] <= 0)) {
            document.getElementById('vsnb-result').innerHTML = '<span style="color:#c0392b;">Please enter valid positive resistance values.</span>';
            return;
        }

        const g = {};
        edgeDefs.forEach(e => { g[e.id] = 1 / R[e.id]; });

        const gTA = g['r-t-a'], gTB = g['r-t-b'], gAB = g['r-a-b'], gAS1 = g['r-a-s1'], gBS2 = g['r-b-s2'];

        // Conservation of flow at Node A and Node B (unknowns PA, PB).
        const A = [
            [-(gTA + gAB + gAS1), gAB],
            [gAB, -(gTB + gAB + gBS2)]
        ];
        const b = [-gTA * P0, -gTB * P0];

        const [PA, PB] = gaussJordan(A, b);

        const Q_T_A  = gTA  * (P0 - PA);
        const Q_T_B  = gTB  * (P0 - PB);
        const Q_A_B  = gAB  * (PA - PB);
        const Q_A_S1 = gAS1 * (PA - 0);
        const Q_B_S2 = gBS2 * (PB - 0);

        const total = Q_A_S1 + Q_B_S2;
        const pct1 = total > 0 ? (100 * Q_A_S1 / total) : 0;
        const pct2 = total > 0 ? (100 * Q_B_S2 / total) : 0;
        const predicted = Q_A_S1 >= Q_B_S2 ? 'Sentinel Node 1' : 'Sentinel Node 2';

        document.getElementById('vsnb-result').innerHTML = `
            <strong>Nodal pressures:</strong> P(Node A) = ${PA.toFixed(3)}, P(Node B) = ${PB.toFixed(3)}<br>
            <strong>Segment flows:</strong><br>
            Tumor→A: ${Q_T_A.toFixed(3)} &nbsp; Tumor→B: ${Q_T_B.toFixed(3)}<br>
            A↔B cross-link: ${Q_A_B.toFixed(3)} &nbsp; A→Sentinel1: ${Q_A_S1.toFixed(3)} &nbsp; B→Sentinel2: ${Q_B_S2.toFixed(3)}<br><br>
            <strong>Predicted primary drainage pathway:</strong> ${predicted}<br>
            Sentinel 1 receives ${pct1.toFixed(1)}% of terminal flow, Sentinel 2 receives ${pct2.toFixed(1)}%.
        `;

        drawNetwork({ Q_T_A, Q_T_B, Q_A_B, Q_A_S1, Q_B_S2 });
    }

    function drawNetwork(flows) {
        const canvas = document.getElementById('vsnbCanvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const maxFlow = Math.max(Math.abs(flows.Q_T_A), Math.abs(flows.Q_T_B), Math.abs(flows.Q_A_B), Math.abs(flows.Q_A_S1), Math.abs(flows.Q_B_S2), 0.001);
        function widthFor(q) { return 1.5 + 6 * (Math.abs(q) / maxFlow); }

        function drawEdge(fromId, toId, q) {
            const p1 = nodePos[fromId], p2 = nodePos[toId];
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineWidth = widthFor(q);
            ctx.strokeStyle = '#e74c3c';
            ctx.stroke();
        }

        drawEdge(0, 1, flows.Q_T_A);
        drawEdge(0, 2, flows.Q_T_B);
        drawEdge(1, 2, flows.Q_A_B);
        drawEdge(1, 3, flows.Q_A_S1);
        drawEdge(2, 4, flows.Q_B_S2);

        Object.keys(nodePos).forEach(id => {
            const n = nodePos[id];
            ctx.beginPath();
            ctx.arc(n.x, n.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = id === '0' ? '#2ecc71' : (id === '3' || id === '4') ? '#3498db' : '#f1c40f';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(n.label, n.x, n.y - 20);
        });
    }

    buildInputsUI();
    drawNetwork({ Q_T_A: 0, Q_T_B: 0, Q_A_B: 0, Q_A_S1: 0, Q_B_S2: 0 });
    window.solveVirtuSNB = solveVirtuSNB;
})();
