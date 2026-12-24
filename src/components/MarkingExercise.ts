// K-16 (annotierter Text) kommt aus @lernapps/app-templates (ab 0.42.0) und wird nicht kopiert: Das ist die dünne Hülle
// dieser App um die Plattform-Komponente.
import { markingExercise } from "@lernapps/app-templates/explainer/components/annotated-text-logic";

export type {
  MarkAnswer,
  MarkingProps,
  MarkingTask,
} from "@lernapps/app-templates/explainer/components/annotated-text-logic";

export const { generate, check, solution, wrong, reason, describe, about, unanswered } = markingExercise(["de"]);
