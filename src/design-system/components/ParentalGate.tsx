import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from './Button';
import { Card } from './Card';
import { LockIcon } from './Icons';

const NUMBER_WORDS: Record<number, string> = {
  1: 'un',
  2: 'deux',
  3: 'trois',
  4: 'quatre',
  5: 'cinq',
  6: 'six',
  7: 'sept',
  8: 'huit',
  9: 'neuf',
};

const HOLD_DURATION_MS = 1800;

function pickChallengeSequence(): [number, number, number] {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  return [pool[0]!, pool[1]!, pool[2]!];
}

export interface ParentalGateProps {
  onUnlock: () => void;
  initialStage?: 'hold' | 'challenge';
  challengeOverride?: readonly [number, number, number];
}

/**
 * Verrouillage parental discret en deux temps :
 * 1. Maintien de 2 secondes (souris, doigt ou touche Entrée/Espace), avec accès direct pour handicap moteur.
 * 2. Consigne écrite sans lecture vocale (3 chiffres en toutes lettres à toucher dans l'ordre).
 */
export function ParentalGate({
  onUnlock,
  initialStage = 'hold',
  challengeOverride,
}: ParentalGateProps) {
  const [stage, setStage] = useState<'hold' | 'challenge'>(initialStage);
  const [holdProgress, setHoldProgress] = useState(0);
  const [challenge, setChallenge] = useState<readonly [number, number, number]>(() =>
    challengeOverride ?? pickChallengeSequence(),
  );
  const [entered, setEntered] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);

  const stopHoldTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const startHold = () => {
    if (timerRef.current !== null) return;
    const startedAt = Date.now();
    timerRef.current = window.setInterval(() => {
      const ratio = Math.min(100, Math.round(((Date.now() - startedAt) / HOLD_DURATION_MS) * 100));
      setHoldProgress(ratio);
      if (ratio >= 100) {
        stopHoldTimer();
        setStage('challenge');
      }
    }, 50);
  };

  const cancelHold = () => {
    stopHoldTimer();
    setHoldProgress(0);
  };

  const handleDigitClick = (digit: number) => {
    const nextIndex = entered.length;
    const expected = challenge[nextIndex];

    if (digit !== expected) {
      setEntered([]);
      setErrorMessage('Ce n’est pas le bon ordre, essayons une nouvelle série.');
      if (!challengeOverride) {
        setChallenge(pickChallengeSequence());
      }
      return;
    }

    setErrorMessage(null);
    const nextEntered = [...entered, digit];
    setEntered(nextEntered);

    if (nextEntered.length === challenge.length) {
      onUnlock();
    }
  };

  return (
    <div className="max-w-xl mx-auto py-4">
      <Card as="section" className="p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3 pb-4 notebook-rule">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-forest-deep">
            <LockIcon className="w-6 h-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-earth-ink">
              Accès réservé aux adultes
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-forest mt-0.5">
              Espace enseignants et parents
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-earth-ink leading-relaxed">
          Cet espace contient les repères scientifiques, les réglages de classe et les coordonnées de
          l&apos;atelier. Cette courte étape évite aux plus jeunes enfants d&apos;y entrer par hasard.
        </p>

        {stage === 'hold' ? (
          <div className="space-y-4">
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  cancelHold();
                }
              }}
              className="w-full min-h-[60px] rounded-2xl border-2 border-forest bg-forest text-paper px-5 py-3.5 text-base font-semibold transition-colors hover:bg-forest-deep cursor-pointer select-none"
            >
              Maintenir 2 secondes pour continuer
            </button>

            <div
              role="progressbar"
              aria-label="Progression du maintien"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={holdProgress}
              className="h-2.5 w-full overflow-hidden rounded-full bg-sage-soft"
            >
              <div
                className="h-full bg-forest transition-[width] duration-75"
                style={{ width: `${holdProgress}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  stopHoldTimer();
                  setStage('challenge');
                }}
                className="text-xs sm:text-sm font-semibold text-earth-ink underline hover:text-forest cursor-pointer min-h-[var(--target-min)] px-1"
              >
                Passer directement à la vérification écrite
              </button>

              <Link to="/" className="text-sm font-semibold text-forest hover:underline">
                ← Retour à l’accueil
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-sage bg-sage-tint p-4 space-y-2">
              <p className="text-sm sm:text-base text-forest font-semibold">
                Touchez les trois nombres dans l&apos;ordre :
              </p>
              <p className="font-display text-lg sm:text-xl font-semibold text-forest-deep">
                {challenge.map((n) => NUMBER_WORDS[n]).join(' · ')}
              </p>
              <p className="text-xs text-earth-ink" aria-live="polite">
                Étape {entered.length} sur {challenge.length}
              </p>
            </div>

            {errorMessage ? (
              <p role="alert" className="text-sm font-semibold text-earth-ink bg-blush-soft rounded-xl px-3.5 py-2 border border-blush">
                {errorMessage}
              </p>
            ) : null}

            <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Pavé numérique">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                const alreadyPicked = entered.includes(digit);
                return (
                  <Button
                    key={digit}
                    variant={alreadyPicked ? 'primary' : 'secondary'}
                    onClick={() => handleDigitClick(digit)}
                    aria-label={`Chiffre ${digit}`}
                    className="text-lg font-bold"
                  >
                    {digit}
                  </Button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEntered([]);
                  setErrorMessage(null);
                  setStage('hold');
                }}
                className="text-xs sm:text-sm text-earth-ink underline hover:text-forest cursor-pointer"
              >
                Revenir à l’étape précédente
              </button>

              <Link to="/" className="text-sm font-semibold text-forest hover:underline">
                ← Retour à l’accueil
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
