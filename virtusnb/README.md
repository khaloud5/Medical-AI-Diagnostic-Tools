# VirtuSNB — Lymphatic Pressure-Flow Numerical Solver

A physics-based numerical model for sentinel lymph node prediction. The lymphatic drainage network is modeled as a resistive circuit analogue: each segment obeys a Poiseuille/Ohmic relation `Q = ΔP / R`, and each interior node obeys conservation of flow (a Kirchhoff's-current-law analogue). The solver assembles the resulting linear system for the unknown nodal pressures and solves it by Gauss-Jordan elimination with partial pivoting. The predicted primary drainage pathway is whichever sentinel node receives the larger computed flow.

## Files

- `index.html` + `virtusnb.js` — interactive browser demo (editable resistances, live solve, canvas visualization of the flow network).
- `VirtuSNBSolver.java` — standalone Java console implementation of the identical solver.

## Network topology (fixed, 5 nodes)

```
Tumor --R(T-A)--> Node A --R(A-S1)--> Sentinel 1
  |                  |
R(T-B)          R(A-B) (cross-link)
  |                  |
  v                  v
Node B --R(B-S2)--> Sentinel 2
```

The tumor node is fixed at source pressure `P0`; both sentinel nodes are fixed at sink pressure `0`. Node A and Node B pressures are solved for.

## Running the Java version

```bash
javac VirtuSNBSolver.java
java VirtuSNBSolver [P0] [R_TumorA] [R_TumorB] [R_A_B] [R_A_S1] [R_B_S2]

# Example (matches the browser demo defaults):
java VirtuSNBSolver 10 1.0 1.5 3.0 1.0 1.0
```

Prints nodal pressures, all segment flows, the predicted sentinel node, and the percentage flow split between the two candidate sentinel nodes.

## Running the browser version

Open `index.html`, adjust the source pressure and segment resistances, click "Solve Network."

## Validation note

The flow-conservation identity (inflow = outflow at every interior node) has been checked numerically against an independent solve and holds to floating-point precision — the linear algebra is correct. What has **not** been validated is the model's correspondence to real lymphatic anatomy or physiology.

## Disclaimer

This is a conceptual, physics-based numerical simulation for research and methodological exploration, using a simplified fixed five-node topology and idealized linear (Ohmic) resistances. It has not been clinically validated against lymphoscintigraphy or intraoperative mapping outcomes and is not intended for surgical planning or patient care.
