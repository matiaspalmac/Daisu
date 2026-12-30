'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { BookOpenIcon, BrainIcon, CheckCircleIcon, CircleNotchIcon, ClockCounterClockwiseIcon, LightbulbIcon, LightningIcon, PencilLineIcon, TextAlignLeftIcon, TrophyIcon, XCircleIcon } from '@phosphor-icons/react'
import PageHeader from '@/components/page-header'
import { Tab, TabPanel, Tabs } from '@/components/ui/tabs'
import { apiFetch } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'

interface Quiz {
  id: number
  questions: Array<{ type: 'translate' | 'fill_blank' | 'grammar' | 'vocabulary'; prompt: string; options: string[] }>
}
interface Result {
  score: number
  total: number
  xpEarned?: number // only known right after submitting
  corrections: Array<{ index: number; prompt: string; your_answer: string; correct_answer: string; is_correct: boolean }>
}
interface Attempt { id: number; score: number; total_questions: number; completed_at: string }

const ICONS = { translate: BookOpenIcon, fill_blank: PencilLineIcon, grammar: TextAlignLeftIcon, vocabulary: LightbulbIcon }
const percent = (score: number, total: number) => (total > 0 ? Math.round(score / total * 100) : 0)

const Loading = () => <CircleNotchIcon size={32} className="animate-spin mx-auto my-16 text-[var(--primary-text)]" />

function Problem({ text, action, onRetry }: { text: string; action: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel py-12 px-4 text-center">
      <p className="mb-4 text-[var(--text2)]">{text}</p>
      <button onClick={onRetry} className="btn btn-primary">{action}</button>
    </div>
  )
}

export default function QuizClient() {
  const t = useTranslations('QuizPage')
  const [tab, setTab] = useState<'quiz' | 'history'>('quiz')
  return (
    <div className="max-w-3xl mx-auto px-4 pt-10 pb-16">
      <PageHeader image="quiz" title={t('title')} subtitle={t('subtitle')} />
      <Tabs label={t('title')} className="mb-6">
        <Tab name="quiz" selected={tab === 'quiz'} onSelect={() => setTab('quiz')}><BrainIcon size={16} /> {t('tab.quiz')}</Tab>
        <Tab name="history" selected={tab === 'history'} onSelect={() => setTab('history')}><ClockCounterClockwiseIcon size={16} /> {t('tab.history')}</Tab>
      </Tabs>
      {/* Both stay in place: looking at the history must not lose the answers */}
      <div hidden={tab !== 'quiz'}><TabPanel name="quiz"><Today /></TabPanel></div>
      {tab === 'history' && <TabPanel name="history"><History /></TabPanel>}
    </div>
  )
}

function Today() {
  const t = useTranslations('QuizPage')
  const locale = useLocale()
  const { data, error, reload } = useApi<{ quiz: Quiz; already_attempted: boolean }>(`/api/quizzes/daily?language=${locale.slice(0, 2)}`)
  const past = useApi<Result>(data?.already_attempted ? `/api/quizzes/${data.quiz.id}/results` : null)
  const [result, setResult] = useState<Result | null>(null)

  if (error || past.error) return <Problem text={t('errorLoad')} action={t('retry')} onRetry={() => { reload(); past.reload() }} />
  if (result) return <ResultView result={result} />
  if (!data) return <Loading />
  if (data.already_attempted) return past.data ? <ResultView result={past.data} /> : <Loading />
  if (!data.quiz.questions?.length) return <p className="panel py-12 px-4 text-center text-[var(--text2)]">{t('noQuiz')}</p>
  return <Questions key={data.quiz.id} quiz={data.quiz} onDone={setResult} />
}

function Questions({ quiz, onDone }: { quiz: Quiz; onDone: (result: Result) => void }) {
  const t = useTranslations('QuizPage')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const title = useRef<HTMLLegendElement>(null)
  useEffect(() => { if (index > 0) title.current?.focus() }, [index]) // so a screen reader says the new question

  const total = quiz.questions.length
  const question = quiz.questions[index]
  const chosen = answers[index]
  const Icon = ICONS[question.type] ?? LightbulbIcon

  const next = async (e: React.FormEvent) => {
    e.preventDefault()
    if (index < total - 1) return setIndex(index + 1)
    setSending(true)
    setFailed(false)
    const res = await apiFetch(`/api/quizzes/${quiz.id}/attempt`, { method: 'POST', body: JSON.stringify({ answers }) }).catch(() => null)
    if (res?.ok) return onDone(await res.json())
    setFailed(true) // the answers are still here to send again
    setSending(false)
  }

  return (
    <form onSubmit={next}>
      <div className="flex justify-between text-sm mb-1.5 text-[var(--text2)]"><span>{t('questionOf', { current: index + 1, total })}</span></div>
      <div aria-hidden="true" className="h-2.5 mb-5 rounded-full overflow-hidden bg-[var(--surface3)]">
        <div className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-300" style={{ width: `${index / total * 100}%` }} />
      </div>
      <fieldset key={index} className="rise panel rounded-3xl p-5 sm:p-8 mb-4">
        <legend ref={title} tabIndex={-1} className="float-left w-full mb-6 !outline-none">
          <span className="tag tone-primary mb-3"><Icon size={13} /> {t(`questionType.${question.type}`)}</span>
          <span className="block text-2xl font-bold leading-snug break-words">{question.prompt}</span>
        </legend>
        <div className="clear-both flex flex-col gap-2.5">
          {question.options.map((option, i) => (
            <label key={option} className="flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium cursor-pointer border-2 border-[var(--border)] hover:border-[var(--primary-text)] has-checked:border-[var(--primary-text)] has-checked:bg-[var(--primary-light)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--primary-text)]">
              <input type="radio" name="answer" required checked={chosen === option} onChange={() => setAnswers({ ...answers, [index]: option })} className="sr-only" />
              <span aria-hidden="true" className="font-bold text-[var(--text3)]">{String.fromCharCode(65 + i)}</span>
              <span className="min-w-0 break-words">{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {failed && <p role="alert" className="mb-3 text-sm font-semibold text-[var(--danger)]">{t('errorSubmit')}</p>}
      <div className="flex gap-2">
        {index > 0 && <button type="button" onClick={() => setIndex(index - 1)} disabled={sending} className="btn btn-quiet min-h-12">{t('previous')}</button>}
        <button disabled={!chosen || sending} className="btn btn-primary min-h-12 flex-1">{t(sending ? 'submitting' : index === total - 1 ? 'finish' : 'next')}</button>
      </div>
    </form>
  )
}

function ResultView({ result }: { result: Result }) {
  const t = useTranslations('QuizPage')
  const score = percent(result.score, result.total)
  return (
    <>
      <div role="status" className="rise panel rounded-3xl p-6 text-center mb-4">
        {score >= 70 && <Image src="/brand/wow.webp" alt="" width={220} height={105} className="w-36 h-auto mx-auto mb-3 -rotate-6" />}
        <h2 className="text-4xl font-extrabold">{result.score}/{result.total}</h2>
        <p className="mt-1 text-[var(--text2)]">{t(score === 100 ? 'result.perfect' : score >= 70 ? 'result.good' : 'result.tryAgain')}</p>
        {result.xpEarned !== undefined && <p className="tag tone-primary text-sm mt-3"><LightningIcon weight="fill" size={14} /> +{result.xpEarned} XP</p>}
        <p className="mt-3 text-sm text-[var(--text2)]">{t('alreadyAttempted')}</p>
      </div>
      {result.corrections.length > 0 && (
        <section className="panel p-5">
          <h2 className="text-lg font-bold mb-2">{t('result.corrections')}</h2>
          <ol className="divide-y divide-[var(--border)]">
            {result.corrections.map(c => (
              <li key={c.index} className="flex gap-3 py-3 text-sm break-words">
                {c.is_correct
                  ? <CheckCircleIcon size={20} weight="fill" aria-label={t('result.right')} className="flex-shrink-0 text-[var(--success)]" />
                  : <XCircleIcon size={20} weight="fill" aria-label={t('result.wrong')} className="flex-shrink-0 text-[var(--danger)]" />}
                <div className="min-w-0">
                  <p className="font-semibold">{c.prompt}</p>
                  {!c.is_correct && <p className="text-[var(--text2)]">{t('result.yourAnswer')}: <b className="text-[var(--danger)]">{c.your_answer}</b></p>}
                  <p className="text-[var(--text2)]">{t('result.correctAnswer')}: <b className="text-[var(--success)]">{c.correct_answer}</b></p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  )
}

function History() {
  const t = useTranslations('QuizPage')
  const format = useFormatter()
  const { data: attempts, error, reload } = useApi<Attempt[]>('/api/quizzes/history')

  if (error) return <Problem text={t('history.empty')} action={t('retry')} onRetry={reload} />
  if (!attempts) return <Loading />
  if (!attempts.length) return <p className="panel py-12 px-4 text-center text-[var(--text2)]">{t('history.noAttempts')}</p>
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 mb-5">
        {[
          [TrophyIcon, 'tone-warning', t('history.best'), `${Math.max(...attempts.map(a => percent(a.score, a.total_questions)))} %`] as const,
          [CheckCircleIcon, 'tone-success', t('history.total'), attempts.length] as const,
        ].map(([Icon, tone, label, value]) => (
          <div key={label} className={`panel p-4 flex items-center gap-3 ${tone}`}>
            <Icon size={28} weight="fill" className="flex-shrink-0 text-[var(--tone)]" />
            <div className="flex flex-col-reverse"><dt className="text-sm text-[var(--text2)]">{label}</dt><dd className="text-2xl font-bold leading-tight">{value}</dd></div>
          </div>
        ))}
      </dl>
      <ul aria-label={t('history.pastAttempts')} className="panel divide-y divide-[var(--border)]">
        {attempts.map(a => (
          <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{a.score}/{a.total_questions} {t('history.correct')}</p>
              <p className="text-sm text-[var(--text2)]">{format.dateTime(new Date(a.completed_at), { dateStyle: 'medium' })}</p>
            </div>
            <span className={`tag ${percent(a.score, a.total_questions) >= 70 ? 'tone-success' : 'tone-warning'}`}>{percent(a.score, a.total_questions)} %</span>
          </li>
        ))}
      </ul>
    </>
  )
}
