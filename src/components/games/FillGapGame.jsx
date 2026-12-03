
import ChoiceQuestion from "./ChoiceQuestion";
import { getOptions } from "../../utils/gameLogic";

export default function FillGapGame({
  words,
  index,
  answer,
  onAnswer,
  onNext,
  nextLabel,
}) {
  const word = words[index];
  const managed = word.managedQuestions?.gap;

  const options = managed
    ? managed.options
    : getOptions(words, index, "gap");

  const correctValue = managed
    ? managed.options[managed.correctIndex]
    : word.word;

  const prompt = managed
    ? managed.question
    : word.gapSentence;

  return (
    <ChoiceQuestion
      heading="Fill the Gap"
      prompt={prompt}
      options={options}
      correctValue={correctValue}
      answer={answer}
      onAnswer={onAnswer}
      onNext={onNext}
      nextLabel={nextLabel}
      accent="pink"
    />
  );
}
