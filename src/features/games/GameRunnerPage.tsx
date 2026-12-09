import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { resolveLevelAudioId } from '@/content/audioRegistry';
import { LEVELS_BY_ID } from '@/content/config/levels';
import { getGameById, PHYLLIUM_GAMES } from '@/content/modules/phyllium/games';
import { ambientAudio } from '@/core/audio/ambientAudio';
import { pickForLevel } from '@/core/content/level';
import type { GameDefinition, Level } from '@/core/content/types';
import { useSpeech } from '@/core/speech/useSpeech';
import { useAppStore } from '@/core/storage/appStore';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { CheckIcon } from '@/design-system/components/Icons';
import { ChoiceActivity } from '@/features/activities/ChoiceActivity';
import { CompareActivity } from '@/features/activities/CompareActivity';
import { DragToTargetActivity } from '@/features/activities/DragToTargetActivity';
import { HiddenObjectActivity } from '@/features/activities/HiddenObjectActivity';
import { MagnifierLabActivity } from '@/features/activities/MagnifierLabActivity';
import { MemoryActivity } from '@/features/activities/MemoryActivity';
import { OddOneOutActivity } from '@/features/activities/OddOneOutActivity';
import { PuzzleActivity } from '@/features/activities/PuzzleActivity';
import { RiddleActivity } from '@/features/activities/RiddleActivity';
import { SequenceActivity } from '@/features/activities/SequenceActivity';
import { SortingActivity } from '@/features/activities/SortingActivity';
import { TrueFalseActivity } from '@/features/activities/TrueFalseActivity';
import { MimoCompanion } from '@/features/mascot/MimoCompanion';

function GameSession({
  game,
  level,
  playSeed,
  onNewDraw,
}: {
  game: GameDefinition;
  level: Level;
  playSeed: number;
  onNewDraw: () => void;
}) {
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const autoRead = useAppStore((s) => s.settings.autoRead);
  const voiceEnabled = useAppStore((s) => s.settings.voiceEnabled);
  const recordGamePlayed = useAppStore((s) => s.recordGamePlayed);
  const { speak } = useSpeech();
  const navigate = useNavigate();

  const [completed, setCompleted] = useState(false);

  const levelDef = LEVELS_BY_ID[level];
  const introText = pickForLevel(game.intro, level);
  const doneText = pickForLevel(game.completionMessage, level);
  const introAudioId = resolveLevelAudioId(game.introAudioId, level);
  const doneAudioId = resolveLevelAudioId(game.completionAudioId, level);
  const nextGame = PHYLLIUM_GAMES.find((g) => g.number === game.number + 1);

  const handleComplete = () => {
    recordGamePlayed(game.id);
    setCompleted(true);
    if (soundEffects) ambientAudio.playSoftChime();
    if (autoRead && voiceEnabled) {
      speak(doneText, { audioId: doneAudioId });
    }
  };

  return (
    <div className="space-y-5">
      {/* En-tête du mini-jeu */}
      <Card as="section" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-paper">
              Mini-jeu {game.number} / 12
            </span>
            <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest-deep">
              Niveau {level} · {levelDef.name}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="md" onClick={onNewDraw}>
              Nouveau tirage
            </Button>
            <Link to="/jeux" className="text-sm font-semibold text-forest hover:underline">
              ← Tous les jeux
            </Link>
          </div>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest">
          {game.title}
        </h1>

        <MimoCompanion
          message={completed ? doneText : introText}
          audioId={completed ? doneAudioId : introAudioId}
          mood={completed ? 'encouragement' : 'accueil'}
        />
      </Card>

      {/* Activité en cours ou fin de partie */}
      {!completed ? (
        <>
          {game.engine === 'hidden-object' ? (
            <HiddenObjectActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}

          {game.engine === 'memory' ? (
            <MemoryActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}

          {game.engine === 'puzzle' ? (
            <PuzzleActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}

          {game.engine === 'anatomy' ? (
            <DragToTargetActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}

          {game.engine === 'sorting' ? (
            <SortingActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}

          {game.engine === 'life-cycle' ? (
            <SequenceActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'choice' ? (
            <ChoiceActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'compare' ? (
            <CompareActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'riddle' ? (
            <RiddleActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'true-false' ? (
            <TrueFalseActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'odd-one-out' ? (
            <OddOneOutActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
          {game.engine === 'magnifier' ? (
            <MagnifierLabActivity
              config={game.config}
              level={level}
              seed={playSeed}
              onComplete={handleComplete}
            />
          ) : null}
        </>
      ) : (
        <Card as="section" className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-1 text-sm font-semibold text-paper">
            <CheckIcon className="w-4 h-4" />
            <span>Partie terminée !</span>
          </div>
          <p className="text-base text-forest leading-relaxed">{doneText}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={onNewDraw}>
              Rejouer (nouveau tirage)
            </Button>
            {nextGame ? (
              <Button variant="secondary" onClick={() => navigate(`/jeux/${nextGame.id}`)}>
                Jeu suivant : {nextGame.title} →
              </Button>
            ) : null}
            <Link
              to="/jeux"
              className="inline-flex min-h-[var(--target-min)] items-center justify-center rounded-xl border border-border-warm bg-paper px-4 py-2 text-sm font-semibold text-forest hover:bg-sage-tint"
            >
              Retour aux jeux
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}

export function GameRunnerPage({ initialSeed = 101 }: { initialSeed?: number }) {
  const { gameId } = useParams();
  const level = useAppStore((s) => s.level);
  const [playSeed, setPlaySeed] = useState(initialSeed);

  const game = getGameById(gameId);
  if (!game) {
    return (
      <Card as="section" className="space-y-4">
        <h1 className="font-display text-2xl font-semibold text-forest">Mini-jeu introuvable</h1>
        <p className="text-base text-earth-ink">
          Ce mini-jeu n’est pas encore ouvert ou son identifiant est inconnu.
        </p>
        <Link to="/jeux" className="inline-block font-semibold text-forest underline">
          ← Retourner à la bibliothèque des jeux
        </Link>
      </Card>
    );
  }

  return (
    <GameSession
      key={`${game.id}-${level}-${playSeed}`}
      game={game}
      level={level}
      playSeed={playSeed}
      onNewDraw={() => setPlaySeed((s) => s + 17)}
    />
  );
}
