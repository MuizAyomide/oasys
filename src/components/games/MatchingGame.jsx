
import ChoiceQuestion from "./ChoiceQuestion";
import { getOptions } from "../../utils/gameLogic";

export default function MatchingGame({
  words,
  index,
  answer,
  onAnswer,
  onNext,
  nextLabel,
}) {
  const word = words[index];
  const managed = word.managedQuestions?.matching;

  const options = managed
    ? managed.options
    : getOptions(words, index, "matching");

  const correctValue = managed
    ? managed.options[managed.correctIndex]
    : word.meaning;

  const prompt = managed
    ? managed.question
    : word.word;

  return (
    <ChoiceQuestion
      heading="Match the Meaning"
      prompt={prompt}
      options={options}
      correctValue={correctValue}
      answer={answer}
      onAnswer={onAnswer}
      onNext={onNext}
      nextLabel={nextLabel}
    />
  );
}
