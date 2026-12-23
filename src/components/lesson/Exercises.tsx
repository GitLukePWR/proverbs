import { Check } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import type {
  ApplyItem,
  ChoiceOption,
  CompleteItem,
  ExerciseAnswer,
  ExerciseItem,
  GradeResult,
  MatchItem,
  MeaningItem,
  MisreadingItem,
  MomentItem,
  OriginItem,
  ScenesItem,
  WeighItem,
  WhyItem,
  YoursItem,
} from '../../domain/exercises';
import { BLANK, SCENE_NO, SCENE_YES, sceneAnswer } from '../../domain/exercises';
import { pairMatch, unpairMatch } from '../../domain/lessonRun';

/**
 * One exercise on screen, for each item type the engine builds. Each view
 * shows the question, lets the learner answer (by tap, Tab and Enter, or a
 * number key handled by the player) and, once checked, marks the answer
 * calmly: the right answer gets a tick, a missed choice is simply labelled
 * "Your answer". Scenario choices are never marked either way.
 */

export interface ExerciseViewProps<T extends ExerciseItem = ExerciseItem> {
  item: T;
  answer: ExerciseAnswer | null;
  onAnswer: (answer: ExerciseAnswer) => void;
  /** Set once the answer is checked; the view is then read-only. */
  result: GradeResult | null;
  /** The id of the question's text, so the options can be labelled by it. */
  promptId: string;
}

export function ExerciseView(props: ExerciseViewProps) {
  const { item } = props;
  switch (item.type) {
    case 'meaning':
      return <MeaningView {...props} item={item} />;
    case 'origin':
      return <OriginView {...props} item={item} />;
    case 'misreading':
      return <MisreadingView {...props} item={item} />;
    case 'complete':
      return <CompleteView {...props} item={item} />;
    case 'match':
      return <MatchView {...props} item={item} />;
    case 'apply':
      return <ApplyView {...props} item={item} />;
    case 'why':
      return <WhyView {...props} item={item} />;
    case 'weigh':
      return <WeighView {...props} item={item} />;
    case 'scenes':
      return <ScenesView {...props} item={item} />;
    case 'moment':
      return <MomentView {...props} item={item} />;
    case 'yours':
      return <YoursView {...props} item={item} />;
  }
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** The verse, set as Scripture, with its reference. `quiet` where it is a reminder and the question is elsewhere. */
function VerseCard({ text, reference, quiet = false }: { text: string; reference: string | null; quiet?: boolean }) {
  return (
    <figure className={`rounded-2xl bg-sage-wash/70 px-5 md:px-6 ${quiet ? 'py-4' : 'py-5'}`}>
      <blockquote
        className={`font-serif leading-snug text-forest text-pretty ${
          quiet
            ? 'text-[calc(1.0625rem*var(--reading-scale,1))]'
            : 'text-[calc(1.25rem*var(--reading-scale,1))] md:text-[calc(1.35rem*var(--reading-scale,1))]'
        }`}
      >
        {text}
      </blockquote>
      {reference && <figcaption className="mt-2.5 text-caption font-medium text-sage-deep">{reference}</figcaption>}
    </figure>
  );
}

type OptionState = 'idle' | 'selected' | 'answer' | 'missed' | 'chosen' | 'rest';

function optionState(id: string, selected: string | null, result: GradeResult | null, answerId: string | null): OptionState {
  if (!result) return id === selected ? 'selected' : 'idle';
  if (answerId === null) return id === selected ? 'chosen' : 'rest';
  if (id === answerId) return 'answer';
  return id === selected ? 'missed' : 'rest';
}

const OPTION_STYLES: Record<OptionState, string> = {
  idle: 'border-line bg-paper hover:border-line-strong hover:bg-cream/60 active:scale-[0.99]',
  selected: 'border-forest bg-paper shadow-[inset_0_0_0_1px_var(--color-forest)]',
  answer: 'border-sage-deep bg-sage-wash/70',
  missed: 'border-line-strong bg-paper',
  chosen: 'border-forest bg-paper shadow-[inset_0_0_0_1px_var(--color-forest)]',
  rest: 'border-line bg-transparent opacity-60',
};

const BADGE_STYLES: Record<OptionState, string> = {
  idle: 'border-line-strong text-muted group-hover:border-forest group-hover:text-forest',
  selected: 'border-forest bg-forest text-cream',
  answer: 'border-sage-deep bg-sage-deep text-cream',
  missed: 'border-line-strong text-muted',
  chosen: 'border-forest bg-forest text-cream',
  rest: 'border-line text-faint',
};

const STATE_NOTE: Partial<Record<OptionState, string>> = {
  answer: 'The answer',
  missed: 'Your answer',
  chosen: 'Your choice',
};

interface ChoiceListProps {
  options: readonly ChoiceOption[];
  selected: string | null;
  onSelect: (id: string) => void;
  result: GradeResult | null;
  /** The right option, or null for judgement calls. */
  answerId: string | null;
  labelledBy: string;
  render?: (option: ChoiceOption) => ReactNode;
  /** Lay options side by side (Yes / No). */
  inline?: boolean;
}

/** Numbered options. The number is the key that picks it. */
function ChoiceList({ options, selected, onSelect, result, answerId, labelledBy, render, inline = false }: ChoiceListProps) {
  return (
    <div role="group" aria-labelledby={labelledBy}>
      <ul className={inline ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
        {options.map((option, index) => {
          const state = optionState(option.id, selected, result, answerId);
          const note = STATE_NOTE[state];
          return (
            <li key={option.id}>
              <button
                type="button"
                data-lesson-option={option.id}
                aria-pressed={option.id === selected}
                aria-disabled={result ? true : undefined}
                onClick={() => !result && onSelect(option.id)}
                className={`group flex min-h-14 w-full items-start gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-[background-color,border-color,box-shadow,opacity,transform] duration-[var(--motion-quick)] ease-calm md:px-5 ${OPTION_STYLES[state]} ${
                  result ? 'cursor-default' : ''
                } ${inline ? 'items-center justify-center' : ''}`}
              >
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-caption font-semibold tabular-nums transition-colors duration-[var(--motion-quick)] ${BADGE_STYLES[state]} ${
                    state === 'answer' || state === 'selected' ? 'animate-pop' : ''
                  }`}
                >
                  {state === 'answer' ? <Check size={16} strokeWidth={2.75} /> : index + 1}
                </span>
                <span className={`min-w-0 ${inline ? '' : 'flex-1'} pt-0.5`}>
                  <span className="block leading-snug text-ink">{render ? render(option) : option.text}</span>
                  {note && (
                    <span className={`mt-1 block text-caption font-medium ${state === 'answer' ? 'text-sage-deep' : 'text-muted'}`}>
                      <span className="sr-only">, </span>
                      {note}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Opening words where the keyword is masked: a visible blank, read out as "blank". */
export function WithBlanks({ text }: { text: string }) {
  const parts = text.split(BLANK);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <>
              <span aria-hidden className="mx-0.5 inline-block w-[3.5ch] translate-y-[0.15em] border-b-2 border-dashed border-sage-deep/70" />
              <span className="sr-only">blank</span>
            </>
          )}
        </span>
      ))}
    </>
  );
}

const asChoice = (answer: ExerciseAnswer | null) => (typeof answer === 'string' ? answer : null);

/* ------------------------------------------------------------------ */
/* Item types                                                          */
/* ------------------------------------------------------------------ */

function MeaningView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<MeaningItem>) {
  const reverse = item.direction === 'gist-to-verse';
  return (
    <div className="space-y-5">
      {reverse ? (
        <figure className="rounded-2xl bg-sage-wash/70 px-5 py-5 md:px-6">
          <figcaption className="text-caption font-medium text-sage-deep">In a line</figcaption>
          <p className="mt-1.5 font-serif text-[calc(1.25rem*var(--reading-scale,1))] italic leading-snug text-forest text-pretty">“{item.stem}”</p>
        </figure>
      ) : (
        <VerseCard text={item.stem} reference={item.reference} />
      )}
      <ChoiceList
        options={item.options}
        selected={asChoice(answer)}
        onSelect={onAnswer}
        result={result}
        answerId={item.answerId}
        labelledBy={promptId}
        render={
          reverse
            ? (o) => (
                <>
                  <span className="block text-caption font-medium text-sage-deep">{o.reference}</span>
                  <span className="mt-0.5 block font-serif text-lead leading-snug">
                    <WithBlanks text={o.text} />
                  </span>
                </>
              )
            : undefined
        }
      />
    </div>
  );
}

function OriginView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<OriginItem>) {
  return (
    <div className="space-y-5">
      <p className="rounded-2xl border border-line bg-paper px-5 py-4 text-body-sm leading-relaxed text-muted">
        <span className="font-medium text-forest">{item.reference}</span> is part of <span className="font-medium text-forest">{item.sectionTitle}</span>.
      </p>
      <ChoiceList options={item.options} selected={asChoice(answer)} onSelect={onAnswer} result={result} answerId={item.answerId} labelledBy={promptId} />
    </div>
  );
}

function MisreadingView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<MisreadingItem>) {
  return (
    <div className="space-y-5">
      <VerseCard text={item.verse} reference={item.reference} />
      <figure className="rounded-2xl border border-dashed border-line-strong px-5 py-4">
        <figcaption className="text-caption font-medium text-muted">Someone reads it like this</figcaption>
        <blockquote className="mt-1.5 text-lead leading-relaxed text-ink text-pretty">“{item.statement}”</blockquote>
      </figure>
      <ChoiceList options={item.options} selected={asChoice(answer)} onSelect={onAnswer} result={result} answerId={item.answerId} labelledBy={promptId} inline />
    </div>
  );
}

function CompleteView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<CompleteItem>) {
  const chosen = asChoice(answer);
  const right = result?.correct === true;
  return (
    <div className="space-y-5">
      <figure className="rounded-2xl bg-sage-wash/70 px-5 py-5 md:px-6">
        <blockquote className="font-serif text-[calc(1.25rem*var(--reading-scale,1))] leading-[1.6] text-forest text-pretty md:text-[calc(1.35rem*var(--reading-scale,1))]">
          {item.before}
          <span
            className={`mx-0.5 inline-block min-w-[5.5ch] rounded-md border-b-2 px-1.5 text-center transition-colors duration-[var(--motion-quick)] ${
              chosen === null
                ? 'border-dashed border-sage-deep/70 text-transparent'
                : result
                  ? right
                    ? 'border-sage-deep bg-paper/70 text-sage-deep'
                    : 'border-line-strong bg-paper/70 text-muted'
                  : 'border-forest bg-paper/70 text-forest'
            }`}
          >
            {chosen ?? ' '}
            <span className="sr-only">{chosen === null ? 'blank' : ''}</span>
          </span>
          {item.after}
        </blockquote>
        <figcaption className="mt-2.5 text-caption font-medium text-sage-deep">{item.reference}</figcaption>
      </figure>
      <div role="group" aria-labelledby={promptId}>
        <p className="mb-2.5 text-caption text-muted">Choose the missing word</p>
        <ul className="flex flex-wrap gap-2.5">
          {item.bank.map((word, index) => {
            const state = optionState(word, chosen, result, item.answer);
            return (
              <li key={word}>
                <button
                  type="button"
                  data-lesson-option={word}
                  aria-pressed={word === chosen}
                  aria-disabled={result ? true : undefined}
                  onClick={() => !result && onAnswer(word)}
                  className={`group inline-flex min-h-12 items-center gap-2.5 rounded-full border py-2 pl-2 pr-4 font-serif text-title-sm transition-[background-color,border-color,box-shadow,opacity,transform] duration-[var(--motion-quick)] ease-calm ${OPTION_STYLES[state]}`}
                >
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 items-center justify-center rounded-full border font-sans text-caption font-semibold ${BADGE_STYLES[state]}`}
                  >
                    {state === 'answer' ? <Check size={16} strokeWidth={2.75} /> : index + 1}
                  </span>
                  <span className="text-ink">{word}</span>
                  {STATE_NOTE[state] && <span className="sr-only">, {STATE_NOTE[state]}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

type Pending = { side: 'proverb' | 'meaning'; id: string } | null;

/**
 * Tap a proverb, then its meaning (or the other way round). Pairs share a
 * number. Tapping a paired item frees it to pair again.
 */
function MatchView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<MatchItem>) {
  const pairs = typeof answer === 'object' && answer !== null ? answer : {};
  const [pending, setPending] = useState<Pending>(null);
  const [said, setSaid] = useState('');
  const statusId = useId();
  const what = item.to === 'moment' ? { one: 'moment', many: 'Moments' } : { one: 'meaning', many: 'Meanings' };
  const pairNumber = (proverbId: string) => item.pairs.findIndex((p) => p.proverbId === proverbId) + 1;
  const proverbFor = (optionId: string) => Object.keys(pairs).find((p) => pairs[p] === optionId);
  const gistOf = (optionId: string) => item.options.find((o) => o.id === optionId)?.text ?? '';
  const refOf = (proverbId: string) => item.pairs.find((p) => p.proverbId === proverbId)?.reference ?? '';

  const join = (proverbId: string, optionId: string) => {
    onAnswer(pairMatch(pairs, proverbId, optionId));
    setPending(null);
    setSaid(`${refOf(proverbId)} matched with: ${gistOf(optionId)}`);
  };

  const tapProverb = (proverbId: string) => {
    if (result) return;
    if (pending?.side === 'meaning') return join(proverbId, pending.id);
    if (pairs[proverbId]) onAnswer(unpairMatch(pairs, proverbId));
    setPending(pending?.side === 'proverb' && pending.id === proverbId ? null : { side: 'proverb', id: proverbId });
    setSaid(`${refOf(proverbId)} chosen. Now choose its ${what.one}.`);
  };

  const tapMeaning = (optionId: string) => {
    if (result) return;
    if (pending?.side === 'proverb') return join(pending.id, optionId);
    const owner = proverbFor(optionId);
    if (owner) onAnswer(unpairMatch(pairs, owner));
    setPending(pending?.side === 'meaning' && pending.id === optionId ? null : { side: 'meaning', id: optionId });
    setSaid(`${what.one === 'moment' ? 'Moment' : 'Meaning'} chosen. Now choose its proverb.`);
  };

  const isRight = (proverbId: string) => pairs[proverbId] === proverbId;
  const cell = (active: boolean, paired: boolean, mark: 'right' | 'missed' | null) =>
    `flex min-h-14 w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-[background-color,border-color,box-shadow,opacity] duration-[var(--motion-quick)] ease-calm ${
      mark === 'right'
        ? 'border-sage-deep bg-sage-wash/70'
        : mark === 'missed'
          ? 'border-line-strong bg-paper'
          : active
            ? 'border-forest bg-paper shadow-[inset_0_0_0_1px_var(--color-forest)]'
            : paired
              ? 'border-line-strong bg-cream/70'
              : 'border-line bg-paper hover:border-line-strong hover:bg-cream/60'
    } ${result ? 'cursor-default' : ''}`;
  const badge = (n: number | null, mark: 'right' | 'missed' | null) => (
    <span
      aria-hidden
      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-caption font-semibold tabular-nums ${
        mark === 'right' ? 'border-sage-deep bg-sage-deep text-cream' : n ? 'border-forest bg-forest text-cream animate-pop' : 'border-dashed border-line-strong text-transparent'
      }`}
    >
      {mark === 'right' ? <Check size={16} strokeWidth={2.75} /> : (n ?? '·')}
    </span>
  );

  return (
    <div className="space-y-4" role="group" aria-labelledby={promptId}>
      <p className="text-caption text-muted">Choose a proverb, then the {what.one} that fits it. Choose a matched one again to change it.</p>
      <div className="grid gap-5 md:grid-cols-2 md:gap-4">
        <div>
          <h3 className="eyebrow mb-2">Proverbs</h3>
          <ul className="space-y-2">
            {item.pairs.map((p) => {
              const paired = pairs[p.proverbId];
              const mark = result ? (isRight(p.proverbId) ? 'right' : 'missed') : null;
              return (
                <li key={p.proverbId}>
                  <button
                    type="button"
                    aria-pressed={pending?.side === 'proverb' && pending.id === p.proverbId}
                    aria-disabled={result ? true : undefined}
                    onClick={() => tapProverb(p.proverbId)}
                    className={cell(pending?.side === 'proverb' && pending.id === p.proverbId, !!paired, mark)}
                  >
                    {badge(paired ? pairNumber(p.proverbId) : null, mark)}
                    <span className="min-w-0 flex-1">
                      <span className="block text-caption font-medium text-sage-deep">{p.reference}</span>
                      <span className="mt-0.5 block font-serif text-lead leading-snug text-ink">
                        <WithBlanks text={p.opening} />
                      </span>
                      <span className="sr-only">
                        {paired ? `, matched with: ${gistOf(paired)}` : ', not matched yet'}
                        {mark === 'right' ? ', right' : mark === 'missed' ? ', not this pairing' : ''}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-2">{what.many}</h3>
          <ul className="space-y-2">
            {item.options.map((o) => {
              const owner = proverbFor(o.id);
              const mark = result && owner ? (owner === o.id ? 'right' : 'missed') : null;
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    aria-pressed={pending?.side === 'meaning' && pending.id === o.id}
                    aria-disabled={result ? true : undefined}
                    onClick={() => tapMeaning(o.id)}
                    className={cell(pending?.side === 'meaning' && pending.id === o.id, !!owner, mark)}
                  >
                    {badge(owner ? pairNumber(owner) : null, mark)}
                    <span className="min-w-0 flex-1 pt-0.5 text-body-sm leading-snug text-ink">
                      {o.text}
                      <span className="sr-only">{owner ? `, matched with ${refOf(owner)}` : ', not matched yet'}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p id={statusId} className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}

function ApplyView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<ApplyItem>) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-sage-wash/70 px-5 py-5 md:px-6">
        <p className="text-caption font-medium text-sage-deep">The situation · {item.reference}</p>
        <h3 className="mt-1.5 font-serif text-title leading-tight text-forest">{item.title}</h3>
        <p className="prose-body mt-2.5 text-ink/90 text-pretty">{item.situation}</p>
      </div>
      <p className="text-body-sm text-muted">Pick the response closest to what you’d really do. There’s no single right answer.</p>
      <ChoiceList
        options={item.options}
        selected={asChoice(answer)}
        onSelect={onAnswer}
        result={result}
        answerId={null}
        labelledBy={promptId}
        render={(o) => {
          const detail = item.options.find((x) => x.id === o.id)?.detail;
          return (
            <>
              <span className="block font-medium">{o.text}</span>
              {detail && <span className="mt-1 block text-body-sm leading-relaxed text-muted">{detail}</span>}
            </>
          );
        }}
      />
    </div>
  );
}

function WhyView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<WhyItem>) {
  return (
    <div className="space-y-5">
      <VerseCard text={item.verse} reference={item.reference} />
      <ChoiceList options={item.options} selected={asChoice(answer)} onSelect={onAnswer} result={result} answerId={item.answerId} labelledBy={promptId} />
    </div>
  );
}

function WeighView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<WeighItem>) {
  return (
    <div className="space-y-5">
      <VerseCard text={item.verse} reference={item.reference} quiet />
      <figure className="rounded-2xl border border-dashed border-line-strong px-5 py-4">
        <figcaption className="text-caption font-medium text-muted">Someone says</figcaption>
        <blockquote className="mt-1.5 text-lead leading-relaxed text-ink text-pretty">‘{item.says}’</blockquote>
      </figure>
      <ChoiceList options={item.options} selected={asChoice(answer)} onSelect={onAnswer} result={result} answerId={item.answerId} labelledBy={promptId} />
    </div>
  );
}

const VERDICTS = [
  { id: SCENE_YES, label: 'Yes' },
  { id: SCENE_NO, label: 'No' },
] as const;

/** Three everyday scenes, each with its own yes or no. Once checked, each one says why. */
function ScenesView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<ScenesItem>) {
  const verdicts = typeof answer === 'object' && answer !== null ? answer : {};
  const baseId = useId();
  return (
    <div className="space-y-5" role="group" aria-labelledby={promptId}>
      <VerseCard text={item.verse} reference={item.reference} quiet />
      <ul className="space-y-3">
        {item.scenes.map((scene) => {
          const textId = `${baseId}-${scene.id}`;
          const chosen = verdicts[scene.id];
          const right = sceneAnswer(scene);
          const landed = chosen === right;
          return (
            <li
              key={scene.id}
              data-scene={scene.id}
              className={`rounded-2xl border px-4 py-4 transition-colors duration-[var(--motion-quick)] md:px-5 ${result && landed ? 'border-sage-deep bg-sage-wash/70' : result ? 'border-line-strong bg-paper' : 'border-line bg-paper'}`}
            >
              <p id={textId} className="leading-snug text-ink text-pretty">
                {scene.text}
              </p>
              {result ? (
                <div className="mt-2.5">
                  <p className={`flex items-center gap-1.5 text-caption font-medium ${landed ? 'text-sage-deep' : 'text-muted'}`}>
                    {landed && <Check size={16} strokeWidth={2.75} className="shrink-0" aria-hidden />}
                    {scene.fits ? 'Yes, it is' : 'No, not this one'}
                    {!landed && ` · you said ${chosen === SCENE_YES ? 'yes' : 'no'}`}
                  </p>
                  <p className="mt-1 text-body-sm leading-relaxed text-ink/85 text-pretty">{scene.note}</p>
                </div>
              ) : (
                <div role="group" aria-labelledby={textId} className="mt-3 grid grid-cols-2 gap-2.5">
                  {VERDICTS.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={chosen === id}
                      onClick={() => onAnswer({ ...verdicts, [scene.id]: id })}
                      className={`min-h-11 rounded-xl border px-4 py-2 font-medium text-ink transition-[background-color,border-color,box-shadow,transform] duration-[var(--motion-quick)] ease-calm ${chosen === id ? OPTION_STYLES.selected : OPTION_STYLES.idle}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MomentView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<MomentItem>) {
  return (
    <div className="space-y-5">
      <p className="rounded-2xl border border-dashed border-line-strong px-5 py-4 text-lead leading-relaxed text-ink text-pretty">{item.moment}</p>
      <ChoiceList
        options={item.options}
        selected={asChoice(answer)}
        onSelect={onAnswer}
        result={result}
        answerId={item.answerId}
        labelledBy={promptId}
        render={(o) => (
          <>
            <span className="block text-caption font-medium text-sage-deep">{o.reference}</span>
            <span className="mt-0.5 block font-serif text-lead leading-snug">{o.text}</span>
          </>
        )}
      />
    </div>
  );
}

function YoursView({ item, answer, onAnswer, result, promptId }: ExerciseViewProps<YoursItem>) {
  return (
    <div className="space-y-5">
      <VerseCard text={item.verse} reference={item.reference} quiet />
      <p className="text-body-sm text-muted">This one is about you, so there’s no right answer. Wize doesn’t keep which one you choose.</p>
      <ChoiceList options={item.options} selected={asChoice(answer)} onSelect={onAnswer} result={result} answerId={null} labelledBy={promptId} />
    </div>
  );
}
