export function prepareQuizQuestions(questions) {
  return questions.map((question, index) => {
    const options = question.options.map((option) => option.trim());
    if (!options[question.correctIndex]) {
      throw new Error(`Question ${index + 1}: the selected correct answer cannot be empty.`);
    }

    return {
      ...question,
      options: options.filter(Boolean),
      correctIndex: options.slice(0, question.correctIndex).filter(Boolean).length,
    };
  });
}
