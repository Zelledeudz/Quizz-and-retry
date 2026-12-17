import { loadQuestions } from "./questions-api.ts";

try {
  const questions = await loadQuestions();
  console.dir(questions, { depth: null });
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}