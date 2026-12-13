import type { Article, Question } from "../types";
import { articles } from "../data/articles";

/**
 * Get a category label for display (e.g., "Singular Genitive Masculine")
 */
export function getCategoryLabel(article: Article): string {
  return `${article.number === "Sg" ? "Singular" : "Plural"} ${article.case} ${article.gender === "M" ? "Masculine" : article.gender === "F" ? "Feminine" : "Neuter"}`;
}

/**
 * Find all articles that have the same form as the given article
 * This is crucial for deduplication - e.g., "των" is correct for all three genitive plurals
 */
export function findArticlesByForm(form: string): Article[] {
  return articles.filter((article) => article.form === form);
}

/**
 * Get all unique forms across the article system
 */
export function getUniqueForms(): string[] {
  const uniqueForms = new Set(articles.map((article) => article.form));
  return Array.from(uniqueForms);
}

/**
 * Generate a random question
 * 1. Pick a random article category
 * 2. Find all articles with the same form (for deduplication)
 * 3. Build 4 unique options (no duplicate forms)
 */
export function generateQuestion(): Question {
  // Pick a random article as the target
  const targetArticle = articles[Math.floor(Math.random() * articles.length)];
  const categoryLabel = getCategoryLabel(targetArticle);
  const correctForm = targetArticle.form;

  // Find all articles that share this form (for validation later)
  const correctArticles = findArticlesByForm(correctForm);

  // Get all unique forms
  const uniqueForms = getUniqueForms();

  // Remove the correct form from the pool
  const optionPool = uniqueForms.filter((form) => form !== correctForm);

  // Shuffle the pool and pick 3 wrong answers
  const shuffled = optionPool.sort(() => Math.random() - 0.5);
  const wrongOptions = shuffled.slice(0, 3);

  // Create the final options array and shuffle
  const options = [correctForm, ...wrongOptions].sort(() => Math.random() - 0.5);

  return {
    categoryLabel,
    correctForm,
    correctArticles,
    targetArticle,
    options,
  };
}

/**
 * Validate if the selected option is correct for the given question
 * An option is correct if it matches the correct form
 */
export function validateAnswer(
  selectedOption: string,
  question: Question
): boolean {
  return selectedOption === question.correctForm;
}
