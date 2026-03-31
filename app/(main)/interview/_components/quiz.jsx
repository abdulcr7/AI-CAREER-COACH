"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { Timer } from "lucide-react";

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  // --- Timer State ---
  const [timeLeft, setTimeLeft] = useState(60);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  // --- Finish Quiz Logic ---
  const calculateScore = useCallback(() => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });
    return (correct / quizData.length) * 100;
  }, [answers, quizData]);

  const finishQuiz = useCallback(async (isAutoSubmit = false) => {
    if (savingResult || resultData) return;
    const score = calculateScore();
    try {
      await saveQuizResultFn(quizData, answers, score);
      if (isAutoSubmit) {
        toast.warning("Time's up! Quiz submitted automatically.");
      } else {
        toast.success("Quiz completed!");
      }
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  }, [calculateScore, quizData, answers, saveQuizResultFn, savingResult, resultData]);

  // --- Handle Next Logic ---
  const handleNext = useCallback((isAutoNext = false) => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setShowExplanation(false);
      setTimeLeft(60); // Reset timer for next question
    } else {
      finishQuiz(isAutoNext); // Pass true if it's coming from timer
    }
  }, [currentQuestion, quizData, finishQuiz]);

  // --- Timer Logic ---
  useEffect(() => {
    if (!quizData || resultData || generatingQuiz) return;

    if (timeLeft <= 0) {
      handleNext(true); // true means it's an auto-next/auto-submit
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, quizData, resultData, generatingQuiz, handleNext]);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setTimeLeft(60);
    generateQuizFn();
    setResultData(null);
  };

  if (generatingQuiz) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  if (resultData) {
    return (
      <div className="mx-2">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>Ready to test your knowledge?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This quiz contains 20 questions specific to your industry and
            skills. Take your time and choose the best answer for each question.
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={generateQuizFn} className="w-full">
            Start Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[currentQuestion];

  return (
    <Card className="mx-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-bold">
          Question {currentQuestion + 1} of {quizData.length}
        </CardTitle>

        {/* Timer Display */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${
          timeLeft < 10 
            ? "bg-red-50 text-red-600 border-red-200 animate-pulse" 
            : "bg-gray-50 text-gray-600 border-gray-200"
        }`}>
          <Timer className="h-4 w-4" />
          <span className="font-mono font-bold">{timeLeft}s</span>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-4">
        <p className="text-lg font-medium">{question.question}</p>
        <RadioGroup
          onValueChange={handleAnswer}
          value={answers[currentQuestion]}
          className="space-y-2"
        >
          {question.options.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`} className="cursor-pointer font-normal">{option}</Label>
            </div>
          ))}
        </RadioGroup>

        {/* --- COMMENTED EXPLANATION SECTION --- */}
        {/* showExplanation && (
          <div className="mt-4 p-4 bg-muted rounded-lg border border-dashed border-gray-300">
            <p className="font-medium text-blue-600">Explanation:</p>
            <p className="text-muted-foreground">{question.explanation}</p>
          </div>
        ) */}
      </CardContent>
      
      <CardFooter className="flex justify-between items-center">
        {/* --- COMMENTED SHOW EXPLANATION BUTTON --- */}
        {/* !showExplanation && (
          <Button
            onClick={() => setShowExplanation(true)}
            variant="outline"
            disabled={!answers[currentQuestion]}
          >
            Show Explanation
          </Button>
        ) */}

        <Button
          onClick={() => handleNext(false)}
          disabled={savingResult}
          className="ml-auto"
        >
          {savingResult && (
            <BarLoader className="mr-2" width={20} color="white" />
          )}
          {currentQuestion < quizData.length - 1
            ? "Next Question"
            : "Finish Quiz"}
        </Button>
      </CardFooter>
    </Card>
  );
}