import java.util.Random;

/**
 * EpidemicCA — a stochastic SIR (Susceptible-Infected-Recovered) cellular automaton
 * on a discrete 2D lattice with Moore (8-cell) neighborhoods.
 *
 * This is the reference implementation of the same update rule used in the
 * browser demo (epidemic.js / index.html in this folder). It runs as a console
 * program: at each time step it prints the S/I/R counts, and terminates when
 * the epidemic burns out (no infected cells remain) or a maximum step count
 * is reached.
 *
 * Model:
 *   - Each cell is in state S (susceptible), I (infected), or R (recovered).
 *   - A susceptible cell becomes infected with probability
 *         p_infect = 1 - (1 - beta)^n
 *     where n is the number of infected cells in its 8-cell neighborhood and
 *     beta is the per-neighbor transmission probability.
 *   - An infected cell recovers with probability gamma at each time step.
 *   - Recovered cells are terminal (no reinfection in this simple model).
 *
 * Reference for CA-based epidemic modeling methodology:
 *   White SH, del Rey AM, Sanchez GR. Modeling epidemics using cellular automata.
 *   Applied Mathematics and Computation. 2007;186(1):193-202.
 *   doi:10.1016/j.amc.2006.06.126
 *
 * Usage:
 *   javac EpidemicCA.java
 *   java EpidemicCA [gridSize] [beta] [gamma] [maxSteps]
 *
 * Example:
 *   java EpidemicCA 50 0.30 0.10 200
 */
public class EpidemicCA {

    private static final int S = 0;
    private static final int I = 1;
    private static final int R = 2;

    private final int gridSize;
    private final double beta;
    private final double gamma;
    private int[][] grid;
    private final Random rng = new Random();

    public EpidemicCA(int gridSize, double beta, double gamma) {
        this.gridSize = gridSize;
        this.beta = beta;
        this.gamma = gamma;
        this.grid = new int[gridSize][gridSize];
        seed();
    }

    /** Seed a small cluster of infected cells at the center of the grid. */
    private void seed() {
        int cx = gridSize / 2;
        int cy = gridSize / 2;
        grid[cy][cx] = I;
        grid[cy][cx + 1] = I;
        grid[cy + 1][cx] = I;
    }

    /** Count infected cells in the 8-cell Moore neighborhood of (x, y). */
    private int countInfectedNeighbors(int x, int y) {
        int count = 0;
        for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
                if (dx == 0 && dy == 0) continue;
                int nx = x + dx;
                int ny = y + dy;
                if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
                    if (grid[ny][nx] == I) count++;
                }
            }
        }
        return count;
    }

    /** Advance the automaton by one time step. */
    public void step() {
        int[][] newGrid = new int[gridSize][gridSize];
        for (int y = 0; y < gridSize; y++) {
            System.arraycopy(grid[y], 0, newGrid[y], 0, gridSize);
        }

        for (int y = 0; y < gridSize; y++) {
            for (int x = 0; x < gridSize; x++) {
                int state = grid[y][x];
                if (state == S) {
                    int n = countInfectedNeighbors(x, y);
                    double infectionChance = 1 - Math.pow(1 - beta, n);
                    if (rng.nextDouble() < infectionChance) {
                        newGrid[y][x] = I;
                    }
                } else if (state == I) {
                    if (rng.nextDouble() < gamma) {
                        newGrid[y][x] = R;
                    }
                }
            }
        }
        grid = newGrid;
    }

    /** Returns {susceptibleCount, infectedCount, recoveredCount}. */
    public int[] counts() {
        int s = 0, i = 0, r = 0;
        for (int y = 0; y < gridSize; y++) {
            for (int x = 0; x < gridSize; x++) {
                switch (grid[y][x]) {
                    case S: s++; break;
                    case I: i++; break;
                    case R: r++; break;
                }
            }
        }
        return new int[] {s, i, r};
    }

    public static void main(String[] args) {
        int gridSize = args.length > 0 ? Integer.parseInt(args[0]) : 50;
        double beta = args.length > 1 ? Double.parseDouble(args[1]) : 0.30;
        double gamma = args.length > 2 ? Double.parseDouble(args[2]) : 0.10;
        int maxSteps = args.length > 3 ? Integer.parseInt(args[3]) : 200;

        EpidemicCA model = new EpidemicCA(gridSize, beta, gamma);

        System.out.printf("Grid: %dx%d | beta=%.2f | gamma=%.2f%n", gridSize, gridSize, beta, gamma);
        System.out.println("step,susceptible,infected,recovered");

        for (int t = 0; t <= maxSteps; t++) {
            int[] c = model.counts();
            System.out.printf("%d,%d,%d,%d%n", t, c[0], c[1], c[2]);
            if (c[1] == 0) {
                System.out.println("Epidemic burned out at step " + t + ".");
                break;
            }
            model.step();
        }
    }
}
