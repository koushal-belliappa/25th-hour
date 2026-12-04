import { useState } from 'react';
import { RotateCcw, Award } from 'lucide-react';
import { RuleCornerHologram } from '../../character/MissMinutesFallback';
import { useExperience } from '../../../context/ExperienceContext';
import {
  PERSONALITY_PROFILES,
  PERSONALITY_QUIZ_QUESTIONS,
  PersonalityId,
} from '../../../data/quizData';
import { soundEngine } from '../../audio/soundEngine';

export function PersonalityQuizSection() {
  const { state, updateState } = useExperience();
  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, PersonalityId>>({});

  const activeProfile = state.timePersonality
    ? PERSONALITY_PROFILES[state.timePersonality]
    : null;
  const currentQ = PERSONALITY_QUIZ_QUESTIONS[step];

  const handleSelectOption = (pId: PersonalityId) => {
    soundEngine.playSfx('gear', state.soundEnabled);
    const nextAnswers = { ...answers, [currentQ.id]: pId };
    setAnswers(nextAnswers);

    if (step < PERSONALITY_QUIZ_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      const tally: Record<PersonalityId, number> = {
        creator: 0,
        dreamer: 0,
        explorer: 0,
        connector: 0,
        restorer: 0,
      };
      Object.values(nextAnswers).forEach((val) => {
        tally[val] += 1;
      });
      const winner = (Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0] ||
        pId) as PersonalityId;
      updateState((prev) => ({ ...prev, timePersonality: winner }));
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setStep(0);
    updateState((prev) => ({ ...prev, timePersonality: null }));
  };

  return (
    <section
      id="quiz-chapter"
      className="workshop-chapter-section quiz-chapter"
      aria-labelledby="quiz-chapter-heading"
    >
      <div className="container">
        <div className="confidential-file-card glass-rule-card interactive-3d-surface">
          <RuleCornerHologram animationState="Waving" />
          <div className="file-header-strip">
            <span className="chapter-eyebrow">CHAPTER SEVEN · CONFIDENTIAL TIME-ASSESSMENT FILE</span>
            <span className="file-stamp-mark">OPTIONAL</span>
          </div>

          <h2 id="quiz-chapter-heading" className="chapter-headline">
            Discover Your Time Personality
          </h2>
          <p className="quiz-disclaimer">
            Playful reflection to help tailor recommendations—not a scientific psychological assessment.
          </p>

          {activeProfile ? (
            <div className="personality-identity-card" aria-live="polite">
              <div className="identity-crest">
                <Award size={20} aria-hidden="true" />
                <span>TIMEKEEPER ARCHETYPE</span>
              </div>
              <h3 className="identity-title">{activeProfile.badgeTitle}</h3>
              <p className="identity-tagline">{activeProfile.tagline}</p>
              <p className="identity-desc">{activeProfile.description}</p>

              <div className="identity-actions">
                <button type="button" className="btn-brass-engraved" onClick={resetQuiz}>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Change / Retake Assessment</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="quiz-flow-box">
              <div className="quiz-progress-label">
                FILE QUERY {step + 1} OF {PERSONALITY_QUIZ_QUESTIONS.length}
              </div>
              <h3 className="quiz-question-title">{currentQ.question}</h3>
              <div className="quiz-options-stack">
                {currentQ.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className="quiz-answer-btn"
                    onClick={() => handleSelectOption(opt.personality)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
