import { formatTime } from '../lib/formatTime';

const BGM_VOLUME = 0.5;

const pick = <T extends Element>(root: HTMLElement, name: string): T => {
  const element = root.querySelector<T>(`[data-js="${name}"]`);
  if (!element) throw new Error(`[data-js="${name}"] が見つかりません`);
  return element;
};

export class Player {
  init(): void {
    const root = document.querySelector<HTMLElement>('[data-js="player"]');
    if (!root) return;

    const list = pick<HTMLElement>(root, 'player-list');
    const start = pick<HTMLButtonElement>(root, 'player-start');
    const toggle = pick<HTMLButtonElement>(root, 'player-toggle');
    const mute = pick<HTMLButtonElement>(root, 'player-mute');
    const seek = pick<HTMLInputElement>(root, 'player-seek');
    const current = pick<HTMLElement>(root, 'player-current');
    const endScreen = pick<HTMLElement>(root, 'player-end');
    const replay = pick<HTMLButtonElement>(root, 'player-replay');
    const bgm = pick<HTMLAudioElement>(root, 'player-bgm');

    const duration = Number(seek.max) * 1000;
    const endScreenAt = Number(endScreen.dataset.at) * 1000;
    const isPlaying = () => root.dataset.state === 'playing';
    // Safari は外部 CSS の読み込みを待たずに module スクリプトを実行し、その時点の getAnimations() は空になるため、使うたびに取得する
    const getAnimation = () => list.getAnimations().at(0);
    const position = () => Number(getAnimation()?.currentTime ?? 0) % duration;
    const moveTo = (time: number) => {
      const animation = getAnimation();
      if (animation) animation.currentTime = time;
      render();
    };

    const render = () => {
      const time = position();
      seek.value = String(time / 1000);
      seek.style.setProperty('--_progress', `${(time / duration) * 100}%`);
      current.textContent = formatTime(time / 1000);
      endScreen.toggleAttribute('inert', time < endScreenAt);
    };

    const tick = () => {
      render();
      if (isPlaying()) requestAnimationFrame(tick);
    };

    const play = () => {
      root.dataset.state = 'playing';
      toggle.setAttribute('aria-label', '一時停止');
      bgm.play().catch(() => {});
      requestAnimationFrame(tick);
    };

    const pause = () => {
      root.dataset.state = 'paused';
      toggle.setAttribute('aria-label', '再生');
      bgm.pause();
      render();
    };

    start.addEventListener('click', () => {
      bgm.volume = BGM_VOLUME;
      play();
      toggle.focus();
    });

    toggle.addEventListener('click', () => {
      if (isPlaying()) {
        pause();
      } else {
        play();
      }
    });

    mute.addEventListener('click', () => {
      bgm.muted = !bgm.muted;
      mute.setAttribute('aria-pressed', String(bgm.muted));
    });

    seek.addEventListener('input', () => {
      moveTo(Number(seek.value) * 1000);
    });

    replay.addEventListener('click', () => {
      moveTo(0);
      if (!isPlaying()) play();
    });

    render();
  }
}
