/**
 * VirtuSNBSolver — a physics-based lymphatic pressure-flow numerical solver
 * for sentinel lymph node prediction.
 *
 * The lymphatic drainage network is modeled as a resistive circuit analogue.
 * Each segment obeys a Poiseuille/Ohmic relation, Q = deltaP / R, and every
 * interior node obeys conservation of flow (Kirchhoff's current law analogue:
 * flow in = flow out). The tumor node is held at a fixed source pressure P0;
 * each candidate sentinel node is held at a fixed sink pressure of 0. The
 * solver assembles the resulting linear system for the unknown pressures at
 * the interior nodes and solves it by Gauss-Jordan elimination with partial
 * pivoting. The predicted primary drainage pathway is the sentinel node that
 * receives the largest computed flow.
 *
 * This mirrors the browser implementation in virtusnb.js / index.html in the
 * same folder, using the identical fixed five-node topology:
 *
 *     Tumor --RTA--> Node A --RAS1--> Sentinel 1
 *       |               |
 *     RTB              RAB (cross-link)
 *       |               |
 *       v               v
 *     Node B --RBS2--> Sentinel 2
 *
 * Usage:
 *   javac VirtuSNBSolver.java
 *   java VirtuSNBSolver [P0] [R_TumorA] [R_TumorB] [R_A_B] [R_A_S1] [R_B_S2]
 *
 * Example (defaults matching the browser demo):
 *   java VirtuSNBSolver 10 1.0 1.5 3.0 1.0 1.0
 *
 * DISCLAIMER: This is a conceptual, physics-based numerical simulation
 * intended for research and methodological exploration. It has not been
 * clinically validated against lymphoscintigraphy or intraoperative mapping
 * outcomes and is not intended for surgical planning or patient care.
 */
public class VirtuSNBSolver {

    private final double p0;
    private final double rTumorA;
    private final double rTumorB;
    private final double rAB;
    private final double rA_S1;
    private final double rB_S2;

    public VirtuSNBSolver(double p0, double rTumorA, double rTumorB,
                           double rAB, double rA_S1, double rB_S2) {
        this.p0 = p0;
        this.rTumorA = rTumorA;
        this.rTumorB = rTumorB;
        this.rAB = rAB;
        this.rA_S1 = rA_S1;
        this.rB_S2 = rB_S2;
    }

    public static class Result {
        public double pressureA, pressureB;
        public double flowTumorA, flowTumorB, flowAB, flowA_S1, flowB_S2;
        public String predictedSentinel;
        public double pctSentinel1, pctSentinel2;
    }

    /**
     * Solve a general n x n linear system A x = b via Gauss-Jordan elimination
     * with partial pivoting. Returns the solution vector x.
     */
    private static double[] gaussJordan(double[][] A, double[] b) {
        int n = b.length;
        double[][] M = new double[n][n + 1];
        for (int i = 0; i < n; i++) {
            System.arraycopy(A[i], 0, M[i], 0, n);
            M[i][n] = b[i];
        }

        for (int col = 0; col < n; col++) {
            int pivotRow = col;
            for (int r = col; r < n; r++) {
                if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
            }
            double[] tmp = M[col];
            M[col] = M[pivotRow];
            M[pivotRow] = tmp;

            double pivot = M[col][col];
            if (Math.abs(pivot) < 1e-12) continue;

            for (int c = col; c <= n; c++) M[col][c] /= pivot;

            for (int r = 0; r < n; r++) {
                if (r == col) continue;
                double factor = M[r][col];
                for (int c = col; c <= n; c++) {
                    M[r][c] -= factor * M[col][c];
                }
            }
        }

        double[] x = new double[n];
        for (int i = 0; i < n; i++) x[i] = M[i][n];
        return x;
    }

    /** Assemble and solve the nodal pressure system, then derive segment flows. */
    public Result solve() {
        double gTA = 1.0 / rTumorA;
        double gTB = 1.0 / rTumorB;
        double gAB = 1.0 / rAB;
        double gAS1 = 1.0 / rA_S1;
        double gBS2 = 1.0 / rB_S2;

        // Unknowns: [P_A, P_B]. Conservation of flow at each interior node.
        double[][] A = {
            { -(gTA + gAB + gAS1), gAB },
            { gAB, -(gTB + gAB + gBS2) }
        };
        double[] b = { -gTA * p0, -gTB * p0 };

        double[] solution = gaussJordan(A, b);
        double pA = solution[0];
        double pB = solution[1];

        Result res = new Result();
        res.pressureA = pA;
        res.pressureB = pB;
        res.flowTumorA = gTA * (p0 - pA);
        res.flowTumorB = gTB * (p0 - pB);
        res.flowAB     = gAB * (pA - pB);
        res.flowA_S1   = gAS1 * (pA - 0);
        res.flowB_S2   = gBS2 * (pB - 0);

        double total = res.flowA_S1 + res.flowB_S2;
        res.pctSentinel1 = total > 0 ? 100.0 * res.flowA_S1 / total : 0.0;
        res.pctSentinel2 = total > 0 ? 100.0 * res.flowB_S2 / total : 0.0;
        res.predictedSentinel = res.flowA_S1 >= res.flowB_S2 ? "Sentinel Node 1" : "Sentinel Node 2";

        return res;
    }

    public static void main(String[] args) {
        double p0      = args.length > 0 ? Double.parseDouble(args[0]) : 10.0;
        double rTumorA = args.length > 1 ? Double.parseDouble(args[1]) : 1.0;
        double rTumorB = args.length > 2 ? Double.parseDouble(args[2]) : 1.5;
        double rAB     = args.length > 3 ? Double.parseDouble(args[3]) : 3.0;
        double rA_S1   = args.length > 4 ? Double.parseDouble(args[4]) : 1.0;
        double rB_S2   = args.length > 5 ? Double.parseDouble(args[5]) : 1.0;

        VirtuSNBSolver solver = new VirtuSNBSolver(p0, rTumorA, rTumorB, rAB, rA_S1, rB_S2);
        Result r = solver.solve();

        System.out.printf("Source pressure P0 = %.3f%n", p0);
        System.out.printf("Resistances: R(Tumor-A)=%.3f R(Tumor-B)=%.3f R(A-B)=%.3f R(A-S1)=%.3f R(B-S2)=%.3f%n",
                rTumorA, rTumorB, rAB, rA_S1, rB_S2);
        System.out.println();
        System.out.printf("Nodal pressures: P(A) = %.4f, P(B) = %.4f%n", r.pressureA, r.pressureB);
        System.out.println();
        System.out.println("Segment flows:");
        System.out.printf("  Tumor -> A : %.4f%n", r.flowTumorA);
        System.out.printf("  Tumor -> B : %.4f%n", r.flowTumorB);
        System.out.printf("  A <-> B    : %.4f%n", r.flowAB);
        System.out.printf("  A -> S1    : %.4f%n", r.flowA_S1);
        System.out.printf("  B -> S2    : %.4f%n", r.flowB_S2);
        System.out.println();
        System.out.printf("Predicted primary drainage pathway: %s%n", r.predictedSentinel);
        System.out.printf("Sentinel 1 share: %.1f%%  |  Sentinel 2 share: %.1f%%%n",
                r.pctSentinel1, r.pctSentinel2);
    }
}
