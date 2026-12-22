import { INTEREST } from "@/constants/routes";
import type { Program } from "@/types/content";

export const PROGRAMS: readonly Program[] = [
  {
    id: "ai-quality-engineer",
    number: "01",
    color: "marigold",
    tag: "For practitioners",
    title: "The AI Quality Engineer",
    audience:
      "For experienced testers, quality engineers, and test leads who now work with generative and agentic AI systems.",
    summary:
      "A generative AI system can give different answers to the same question, and some of those answers are wrong. Traditional testing was not designed for such systems. This program is. In ten modules you build a small AI system, learn how such systems fail, and practice every step from test strategy to a release decision you can defend.",
    learn: [
      "Build a small AI system yourself, so you know where to look when one fails",
      "How AI systems fail, and why a passing test can mislead",
      "Setting risk thresholds and writing the test strategy",
      "Reading logs and data before you measure anything",
      "Designing evaluations and test data",
      "Building automated graders, and checking them before you trust them",
      "Reporting numbers you can defend",
      "Using AI as a test partner, and checking its work",
      "Testing retrieval, and finding the real cause of a wrong answer",
    ],
    outcome:
      "practiced skills across the full testing cycle for AI systems, and a field guide chapter for every module.",
    note: ["Each module has a live workshop, a hands-on lab, and a practice task."],
    interest: INTEREST.aiQualityEngineer,
  },
  {
    id: "leading-quality",
    number: "02",
    color: "cobalt",
    tag: "For leaders",
    title: "Leading Quality in the Age of AI",
    audience: "For heads of quality, engineering managers, and leaders of technology centers.",
    summary:
      "As AI writes, tests, and releases more software, a quality organization needs a new design, not a new name. In this program you create that design with peers who face the same problem.",
    learn: [
      "What quality means when AI does more of the building",
      "Operating model: the roles, skills, and measures that still matter",
      "Governance that builds trust without slowing delivery",
      "How to lead people through a change that affects their work and their sense of worth",
    ],
    outcome: "a one-page operating model for your organization and a plan for your first ninety days.",
    note: ["Draws on my book ", { em: "Trust at Scale" }, "."],
    interest: INTEREST.leadingQuality,
  },
  {
    id: "founders-program",
    number: "03",
    color: "jade",
    tag: "For founders and CEOs",
    title: "The Firm That Deserves to Exist",
    audience: "A working group for founders and CEOs of IT services and engineering firms.",
    summary:
      "A business model can look successful while it is starting to fail. In this group, a small number of founders work on one question: what will clients pay us for next?",
    learn: [
      "Where AI is reducing the value of what you sell, and how fast",
      "What to stop defending",
      "How to price outcomes instead of effort",
      "Which capabilities clients cannot get from a tool",
    ],
    outcome: "a clear statement of your firm's future value and the first three actions to take.",
    note: ["Based on my book of the same name."],
    interest: INTEREST.foundersProgram,
  },
];
