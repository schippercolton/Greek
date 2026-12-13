import type { Article } from "../types";

// Attic Greek Definite Article - all 24 combinations (4 cases × 3 genders × 2 numbers)
export const articles: Article[] = [
  // Nominative Singular
  { form: "ὁ", case: "Nominative", gender: "M", number: "Sg" },
  { form: "ἡ", case: "Nominative", gender: "F", number: "Sg" },
  { form: "τό", case: "Nominative", gender: "N", number: "Sg" },

  // Genitive Singular
  { form: "τοῦ", case: "Genitive", gender: "M", number: "Sg" },
  { form: "τῆς", case: "Genitive", gender: "F", number: "Sg" },
  { form: "τοῦ", case: "Genitive", gender: "N", number: "Sg" },

  // Dative Singular
  { form: "τῷ", case: "Dative", gender: "M", number: "Sg" },
  { form: "τῇ", case: "Dative", gender: "F", number: "Sg" },
  { form: "τῷ", case: "Dative", gender: "N", number: "Sg" },

  // Accusative Singular
  { form: "τόν", case: "Accusative", gender: "M", number: "Sg" },
  { form: "τήν", case: "Accusative", gender: "F", number: "Sg" },
  { form: "τό", case: "Accusative", gender: "N", number: "Sg" },

  // Nominative Plural
  { form: "οἱ", case: "Nominative", gender: "M", number: "Pl" },
  { form: "αἱ", case: "Nominative", gender: "F", number: "Pl" },
  { form: "τά", case: "Nominative", gender: "N", number: "Pl" },

  // Genitive Plural
  { form: "τῶν", case: "Genitive", gender: "M", number: "Pl" },
  { form: "τῶν", case: "Genitive", gender: "F", number: "Pl" },
  { form: "τῶν", case: "Genitive", gender: "N", number: "Pl" },

  // Dative Plural
  { form: "τοῖς", case: "Dative", gender: "M", number: "Pl" },
  { form: "ταῖς", case: "Dative", gender: "F", number: "Pl" },
  { form: "τοῖς", case: "Dative", gender: "N", number: "Pl" },

  // Accusative Plural
  { form: "τούς", case: "Accusative", gender: "M", number: "Pl" },
  { form: "τάς", case: "Accusative", gender: "F", number: "Pl" },
  { form: "τά", case: "Accusative", gender: "N", number: "Pl" },
];
