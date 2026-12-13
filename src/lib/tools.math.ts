import type { Tool } from "./tools";
import type { MathFamilyConfig } from "@/components/tools/families/MathFamily";

const mt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: MathFamilyConfig): Tool => ({
  slug, name, category: "calculators", icon, desc, keywords, family: { type: "math", config },
});

export const MATH_TOOLS: Tool[] = [
  mt("prime-checker", "Prime Number Checker", "Pc", "Test for primality and find the next prime.", ["prime"], { op: "prime" }),
  mt("prime-factorization", "Prime Factorization", "Pf", "Break a number into its prime factors.", ["factor", "prime"], { op: "factor" }),
  mt("gcd-lcm-calculator", "GCD and LCM Calculator", "Gl", "Greatest common divisor and least common multiple.", ["gcd", "lcm"], { op: "gcd-lcm" }),
  mt("factorial-calculator", "Factorial Calculator", "Fa", "Exact factorial of any number up to 1000.", ["factorial"], { op: "factorial" }),
  mt("exponent-calculator", "Exponent and Root Calculator", "Ex", "Powers and nth roots.", ["exponent", "root"], { op: "exponent" }),
  mt("logarithm-calculator", "Logarithm Calculator", "Lg", "Logarithms in any base, plus ln and log10.", ["log", "ln"], { op: "log" }),
  mt("modulo-calculator", "Modulo Calculator", "Md", "Modulo, remainder and integer quotient.", ["modulo", "remainder"], { op: "modulo" }),
  mt("quadratic-solver", "Quadratic Equation Solver", "Qd", "Real and complex roots of ax squared plus bx plus c.", ["quadratic", "roots"], { op: "quadratic" }),
  mt("fraction-calculator", "Fraction Calculator", "Fr", "Add fractions and simplify the result.", ["fraction"], { op: "fraction" }),
  mt("average-calculator", "Average Calculator", "Av", "Mean, median, sum and count of a list.", ["average", "mean"], { op: "average" }),
  mt("weighted-average", "Weighted Average Calculator", "Wa", "Average where each value carries a weight.", ["weighted average"], { op: "weighted" }),
  mt("ratio-calculator", "Ratio Calculator", "Ra", "Simplify a ratio to its lowest terms.", ["ratio"], { op: "ratio" }),
  mt("proportion-calculator", "Proportion Calculator", "Pr", "Solve a : b = c : x.", ["proportion", "cross multiply"], { op: "proportion" }),
];
