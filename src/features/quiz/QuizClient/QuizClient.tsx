/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowCounterClockwiseIcon, BookOpenIcon, BrainIcon, CaretRightIcon, CheckCircleIcon, CircleNotchIcon,
  ClockCounterClockwiseIcon, ClockIcon, LightbulbIcon, LightningIcon, PencilLineIcon,
  StarIcon, TextAlignLeftIcon, TrophyIcon, XCircleIcon,
} from '@phosphor-icons/react'
import { apiFetch } from '@/lib/api/client'
import { useSession } from '@/lib/session'
import { useLocale } from 'next-intl'
import PageHeader from '@/components/page-header'

// ─── Types ────────────────────────────────────────────────────────────────────

interface QuizQuestion {
  type: 'translate' | 'fill_blank' | 'grammar' | 'vocabulary'
  prompt: string
  options: string[]
}

interface Quiz {
  id: number
  questions: QuizQuestion[]
}

interface Correction {
  index: number
  prompt: string
  your_answer: string
  correct_answer: string
  is_correct: boolean
}

interface QuizResult {
  score: number
  total: number
  xpEarned?: number // only known right after submitting
  corrections: Correction[]
}

interface HistoryEntry {
  id: number
  score: number
  total_questions: number
  completed_at: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const QUESTION_TYPE_ICON: Record<string, React.ElementType> = {
  translate: BookOpenIcon,
  fill_blank: PencilLineIcon,
  grammar: TextAlignLeftIcon,
  vocabulary: LightbulbIcon,
}

const cardVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
    scale: 0.95,
  }),
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function QuestionTypeTag({ type, t }: { type: string; t: any }) {
  const Icon = QUESTION_TYPE_ICON[type] || LightbulbIcon
  return (
    <span
      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
      style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)', color: 'var(--primary-text)' }}
    >
      <Icon size={11} />
      {t(`questionType.${type}`)}
    </span>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function QuizClient() {
  const { status } = useSession()
  const t = useTranslations('QuizPage')
  const locale = useLocale()

  // Tab state
  const [activeTab, setActiveTab] = useState<'quiz' | 'history'>('quiz')

  // Quiz state
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [alreadyAttempted, setAlreadyAttempted] = useState(false)
  const [loadingQuiz, setLoadingQuiz] = useState(true)
  const [quizError, setQuizError] = useState<string | null>(null)

  // In-progress state
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [direction, setDirection] = useState(1)
  const [submitting, setSubmitting] = useState(false)

  // Results state
  const [result, setResult] = useState<QuizResult | null>(null)
  const [loadingResult, setLoadingResult] = useState(false)

  // History state
  const [history, setHistory] = useState<HistoryEntry[] | null>(null)
  const [loadingHistory, setLoadingHistory] = useState(false)

  // Load daily quiz
  const loadQuiz = useCallback(async () => {
    setLoadingQuiz(true)
    setQuizError(null)
    try {
      const res = await apiFetch(`/api/quizzes/daily?language=${locale.slice(0, 2)}`)
      if (!res.ok) throw new Error(String(res.status))
      const data = await res.json()
      setQuiz(data.quiz)
      setAlreadyAttempted(data.already_attempted)
      // If already attempted, load results immediately
      if (data.already_attempted) {
        setLoadingResult(true)
        try {
          const rRes = await apiFetch(`/api/quizzes/${data.quiz.id}/results`)
          if (rRes.ok) setResult(await rRes.json())
        } finally {
          setLoadingResult(false)
        }
      }
    } catch {
      setQuizError(t('errorLoad'))
    } finally {
      setLoadingQuiz(false)
    }
  }, [locale, t])

  useEffect(() => {
    if (status === 'authenticated') {
      loadQuiz()
    }
  }, [status, loadQuiz])

  // Load history when tab changes
  useEffect(() => {
    if (activeTab === 'history' && !history && status === 'authenticated') {
      setLoadingHistory(true)
      apiFetch('/api/quizzes/history')
        .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(setHistory)
        .catch(() => setHistory([]))
        .finally(() => setLoadingHistory(false))
    }
  }, [activeTab, history, status])

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleSelectOption = (option: string) => {
    if (selected !== null) return
    setSelected(option)
  }

  const handleNext = () => {
    if (selected === null || !quiz) return
    const newAnswers = { ...answers, [String(currentIndex)]: selected }
    setAnswers(newAnswers)

    if (currentIndex < quiz.questions.length - 1) {
      setDirection(1)
      setCurrentIndex(i => i + 1)
      setSelected(null)
    } else {
      // Submit
      handleSubmit(newAnswers)
    }
  }

  const handleSubmit = async (finalAnswers: Record<string, string>) => {
    if (!quiz) return
    setSubmitting(true)
    try {
      const res = await apiFetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers: finalAnswers }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = await res.json()
      setResult(data)
    } catch {
      setQuizError(t('errorSubmit'))
    } finally {
      setSubmitting(false)
    }
  }

  // ─── Render guards ───────────────────────────────────────────────────────────

  if (status === 'loading' || loadingQuiz) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <CircleNotchIcon size={36} className="animate-spin mx-auto mb-3" style={{ color: 'var(--primary-text)' }} />
          <p className="text-sm" style={{ color: 'var(--text3)' }}>{t('loading')}</p>
        </motion.div>
      </div>
    )
  }

  if (quizError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center p-8 rounded-2xl max-w-sm mx-auto" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <XCircleIcon size={40} className="mx-auto mb-3" style={{ color: '#ef4444' }} />
          <p className="text-sm mb-4" style={{ color: 'var(--text2)' }}>{quizError}</p>
          <button
            onClick={loadQuiz}
            className="flex items-center gap-2 mx-auto px-4 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--primary)' }}
          >
            <ArrowCounterClockwiseIcon size={14} />
            {t('retry')}
          </button>
        </motion.div>
      </div>
    )
  }

  // ─── Layout ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen pb-16" style={{ background: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto px-4 pt-10">
        <PageHeader image="quiz" title={t('title')} subtitle={t('subtitle')} />
        {/* Tabs */}
        <div className="flex gap-2 mb-6 p-1 rounded-xl" style={{ background: 'var(--surface2)' }}>
          {(['quiz', 'history'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
              style={
                activeTab === tab
                  ? { background: 'var(--surface)', color: 'var(--primary-text)', boxShadow: '0 1px 4px var(--shadow)' }
                  : { color: 'var(--text3)' }
              }
            >
              {tab === 'quiz' ? <BrainIcon size={15} /> : <ClockCounterClockwiseIcon size={15} />}
              {t(`tab.${tab}`)}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === 'quiz' ? (
            <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {result || (alreadyAttempted && loadingResult) ? (
                <ResultView
                  result={result}
                  alreadyAttempted={alreadyAttempted}
                  loading={loadingResult}
                  t={t}
                />
              ) : quiz ? (
                <QuizView
                  quiz={quiz}
                  currentIndex={currentIndex}
                  selected={selected}
                  direction={direction}
                  submitting={submitting}
                  onSelect={handleSelectOption}
                  onNext={handleNext}
                  t={t}
                />
              ) : null}
            </motion.div>
          ) : (
            <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HistoryView history={history} loading={loadingHistory} t={t} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── Quiz View ────────────────────────────────────────────────────────────────

function QuizView({
  quiz,
  currentIndex,
  selected,
  direction,
  submitting,
  onSelect,
  onNext,
  t,
}: {
  quiz: Quiz
  currentIndex: number
  selected: string | null
  direction: number
  submitting: boolean
  onSelect: (o: string) => void
  onNext: () => void
  t: any
}) {
  if (!quiz.questions || quiz.questions.length === 0) {
    return <p className="text-center text-sm py-8" style={{ color: 'var(--text3)' }}>{t('noQuiz')}</p>
  }
  const question = quiz.questions[currentIndex]
  if (!question) return null
  const total = quiz.questions.length
  const progress = ((currentIndex) / total) * 100
  const isLast = currentIndex === total - 1

  return (
    <div>
      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text3)' }}>
          <span>{t('questionOf', { current: currentIndex + 1, total })}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface2)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--primary)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={cardVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.28, ease: 'easeInOut' }}
          className="rounded-3xl p-6 sm:p-8 mb-4"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          {/* Type tag */}
          <div className="mb-3">
            <QuestionTypeTag type={question.type} t={t} />
          </div>

          {/* Question text */}
          <p className="text-2xl font-bold mb-6 leading-snug" style={{ color: 'var(--text)' }}>
            {question.prompt}
          </p>

          {/* Options */}
          <div className="flex flex-col gap-2.5">
            {question.options.map((option, i) => {
              const isSelected = selected === option
              return (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onSelect(option)}
                  disabled={selected !== null}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150"
                  style={{
                    background: isSelected
                      ? 'color-mix(in srgb, var(--primary) 12%, transparent)'
                      : 'var(--surface)',
                    border: isSelected
                      ? '2px solid var(--primary)'
                      : '2px solid var(--border)',
                    color: isSelected ? 'var(--primary-text)' : 'var(--text)',
                    cursor: selected !== null ? 'default' : 'pointer',
                  }}
                >
                  <span className="font-bold mr-2" style={{ color: isSelected ? 'var(--primary-text)' : 'var(--text3)' }}>
                    {String.fromCharCode(65 + i)}.
                  </span>
                  {option}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Next button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onNext}
        disabled={selected === null || submitting}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-150"
        style={{
          background: selected !== null ? 'var(--primary)' : 'var(--surface3)',
          color: selected !== null ? 'white' : 'var(--text3)',
          cursor: selected !== null ? 'pointer' : 'not-allowed',
        }}
      >
        {submitting ? (
          <><CircleNotchIcon size={16} className="animate-spin" />{t('submitting')}</>
        ) : isLast ? (
          <><CheckCircleIcon size={16} />{t('finish')}</>
        ) : (
          <><CaretRightIcon size={16} />{t('next')}</>
        )}
      </motion.button>
    </div>
  )
}

// ─── Result View ──────────────────────────────────────────────────────────────

function ResultView({
  result,
  alreadyAttempted,
  loading,
  t,
}: {
  result: QuizResult | null
  alreadyAttempted: boolean
  loading: boolean
  t: any
}) {
  if (loading || !result) {
    return (
      <div className="text-center py-16">
        <CircleNotchIcon size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--primary-text)' }} />
        <p className="text-sm" style={{ color: 'var(--text3)' }}>{t('loading')}</p>
      </div>
    )
  }

  const percentage = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0
  const isPerfect = percentage === 100
  const isGood = percentage >= 70

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {/* Score card */}
      <div
        className="rounded-2xl p-6 text-center mb-4"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3"
          style={{
            background: isPerfect
              ? '#f59e0b20'
              : isGood
              ? 'color-mix(in srgb, var(--primary) 12%, transparent)'
              : '#ef444420',
          }}
        >
          {isPerfect ? (
            <TrophyIcon size={30} style={{ color: '#f59e0b' }} />
          ) : isGood ? (
            <StarIcon size={30} style={{ color: 'var(--primary-text)' }} />
          ) : (
            <BrainIcon size={30} style={{ color: '#ef4444' }} />
          )}
        </div>
        <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>
          {result.score}/{result.total}
        </h2>
        <p className="text-sm mb-3" style={{ color: 'var(--text3)' }}>
          {isPerfect ? t('result.perfect') : isGood ? t('result.good') : t('result.tryAgain')}
        </p>
        <div className="flex items-center justify-center gap-4 text-sm">
          <div className="flex items-center gap-1.5" style={{ color: '#f59e0b' }}>
            <StarIcon size={14} fill="#f59e0b" />
            <span className="font-bold">{percentage}%</span>
          </div>
          {result.xpEarned !== undefined && (
            <div className="flex items-center gap-1.5" style={{ color: 'var(--primary-text)' }}>
              <LightningIcon weight="fill" size={14} />
              <span className="font-bold">+{result.xpEarned} XP</span>
            </div>
          )}
        </div>
      </div>

      {/* Corrections */}
      {result.corrections.length > 0 && (
        <div className="rounded-2xl overflow-hidden mb-4" style={{ border: '1px solid var(--border)' }}>
          <div
            className="px-4 py-3 text-xs font-bold uppercase tracking-wider"
            style={{ background: 'var(--surface2)', color: 'var(--text3)' }}
          >
            {t('result.corrections')}
          </div>
          {result.corrections.map((ans, i) => {
            return (
              <div
                key={ans.index}
                className="px-4 py-3 flex gap-3"
                style={{
                  background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface2)',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {ans.is_correct ? (
                    <CheckCircleIcon size={16} style={{ color: '#10b981' }} />
                  ) : (
                    <XCircleIcon size={16} style={{ color: '#ef4444' }} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs mb-1 line-clamp-2" style={{ color: 'var(--text2)' }}>{ans.prompt}</p>
                  {!ans.is_correct && (
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
                      <span style={{ color: '#ef4444' }}>
                        <span style={{ color: 'var(--text3)' }}>{t('result.yourAnswer')}: </span>
                        {ans.your_answer}
                      </span>
                      <span style={{ color: '#10b981' }}>
                        <span style={{ color: 'var(--text3)' }}>{t('result.correctAnswer')}: </span>
                        {ans.correct_answer}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Already attempted notice */}
      {alreadyAttempted && (
        <div
          className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
          style={{ background: 'color-mix(in srgb, var(--primary) 8%, transparent)', color: 'var(--primary-text)' }}
        >
          <ClockIcon size={15} />
          {t('alreadyAttempted')}
        </div>
      )}
    </motion.div>
  )
}

// ─── History View ─────────────────────────────────────────────────────────────

function HistoryView({
  history,
  loading,
  t,
}: {
  history: HistoryEntry[] | null
  loading: boolean
  t: any
}) {
  const format = useFormatter()
  if (loading) {
    return (
      <div className="text-center py-16">
        <CircleNotchIcon size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--primary-text)' }} />
        <p className="text-sm" style={{ color: 'var(--text3)' }}>{t('loading')}</p>
      </div>
    )
  }

  if (!history) {
    return (
      <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
        <ClockCounterClockwiseIcon size={40} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm">{t('history.empty')}</p>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: t('history.best'), value: `${Math.max(0, ...history.map(h => Math.round((h.score / h.total_questions) * 100)))}%`, icon: TrophyIcon, color: '#f59e0b' },
          { label: t('history.total'), value: `${history.length}`, icon: CheckCircleIcon, color: '#10b981' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl p-3 text-center"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <Icon size={20} className="mx-auto mb-1" style={{ color }} />
            <p className="text-lg font-bold" style={{ color: 'var(--text)' }}>{value}</p>
            <p className="text-[10px]" style={{ color: 'var(--text3)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Attempt list */}
      {history.length === 0 ? (
        <div className="text-center py-12" style={{ color: 'var(--text3)' }}>
          <ClockCounterClockwiseIcon size={36} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">{t('history.noAttempts')}</p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          <div
            className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
            style={{ background: 'var(--surface2)', color: 'var(--text3)' }}
          >
            {t('history.pastAttempts')}
          </div>
          {history.map((entry, i) => {
            const pct = entry.total_questions > 0 ? Math.round((entry.score / entry.total_questions) * 100) : 0
            const good = pct >= 70
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="px-4 py-3 flex items-center gap-3"
                style={{
                  background: i % 2 === 0 ? 'var(--surface)' : 'var(--surface2)',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold"
                  style={{
                    background: good ? 'color-mix(in srgb, var(--primary) 12%, transparent)' : '#ef444415',
                    color: good ? 'var(--primary-text)' : '#ef4444',
                  }}
                >
                  {pct}%
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                    {entry.score}/{entry.total_questions} {t('history.correct')}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text3)' }}>
                    {format.dateTime(new Date(entry.completed_at), { dateStyle: 'medium' })}
                  </p>
                </div>
                {good ? (
                  <StarIcon size={16} style={{ color: '#f59e0b' }} fill="#f59e0b" />
                ) : (
                  <BrainIcon size={16} style={{ color: 'var(--text3)' }} />
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
