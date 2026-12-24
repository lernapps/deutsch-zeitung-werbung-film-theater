import { describe, expect, it } from "vite-plus/test";
import { check, generate, solution, wrong } from "./MarkingExercise.ts";

const props = {
  text: "Am Montag kam der Brunnen.\nEndlich gibt es Wasser.",
  tasks: [{ task: "Markiere die Meinung.", category: "Meinung", passages: ["Endlich gibt es Wasser"] }],
};

describe("MarkingExercise", () => {
  it("nimmt die Lösung an und eine falsche Markierung nicht", () => {
    const task = generate(1, props);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
  });
});
