# Cellular Automata Epidemic Predictor

A spatially explicit cellular automaton (CA) implementing a stochastic SIR (Susceptible–Infected–Recovered) transition rule on a discrete 2D lattice with Moore (8-cell) neighborhoods — a discrete-space, discrete-time alternative to compartmental ODE models of epidemic dynamics.

## Files

- `index.html` + `epidemic.js` — interactive browser demo (HTML5 Canvas).
- `EpidemicCA.java` — standalone Java console implementation of the identical update rule, for offline/batch runs or integration into a larger pipeline.

## Model

- A susceptible cell becomes infected with probability `1 - (1 - beta)^n`, where `n` is the number of infected neighbors and `beta` is the per-neighbor transmission probability.
- An infected cell recovers with probability `gamma` at each time step.
- Recovered cells are terminal in this simple model (no reinfection).

## Running the Java version

```bash
javac EpidemicCA.java
java EpidemicCA [gridSize] [beta] [gamma] [maxSteps]

# Example:
java EpidemicCA 50 0.30 0.10 200
```

Outputs CSV-style step,S,I,R counts to stdout until the epidemic burns out or `maxSteps` is reached.

## Running the browser version

Open `index.html` in any modern browser. Adjust β (transmission) and γ (recovery) with the sliders, then click "Run Simulation."

## Reference

White SH, del Rey AM, Sánchez GR. Modeling epidemics using cellular automata. *Applied Mathematics and Computation.* 2007;186(1):193–202. doi:10.1016/j.amc.2006.06.126.

## Disclaimer

Research and educational prototype. Not validated against real epidemiological surveillance data; not intended for outbreak forecasting or public health decision-making.
