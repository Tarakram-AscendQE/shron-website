import { useCallback, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import type { Ref } from "react";
import { FILM, PUBLIC_FILES } from "@/constants/site";
import { revealProps } from "@/utils/reveal";

export interface FilmPlayerHandle {
  /** Hide the play button, show the controls, start playing, and focus the video. */
  readonly play: () => void;
}

const noSubscribe = () => () => undefined;

function canPlayMp4(): boolean {
  return document.createElement("video").canPlayType("video/mp4") !== "";
}

/**
 * The manifesto film: a large play button over the poster, then the browser's own controls.
 * Without the script, or where MP4 cannot play, the browser's controls show from the start.
 */
export function FilmPlayer({ ref }: { readonly ref?: Ref<FilmPlayerHandle> }) {
  const video = useRef<HTMLVideoElement>(null);
  const supported = useSyncExternalStore(noSubscribe, canPlayMp4, () => false);
  const [playing, setPlaying] = useState(false);

  const play = useCallback(() => {
    const el = video.current;
    if (!el || !supported) return;
    setPlaying(true);
    el.controls = true;
    el.play().catch(() => {
      /* the visitor can press play in the controls */
    });
    el.focus({ preventScroll: true });
  }, [supported]);

  useImperativeHandle(ref, () => ({ play }), [play]);

  const showButton = supported && !playing;

  return (
    <figure
      className="relative m-0 aspect-video overflow-hidden rounded-card bg-ink shadow-[0_34px_70px_-36px_rgba(10,15,30,0.55)]"
      {...revealProps(true)}
    >
      {/*
        No captions track yet: captions need the film's narration script (see the content checklist).
        The film's words are on the page below it, in "Read the film in words".
      */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- captions pending the narration script; transcript is on the page */}
      <video
        ref={video}
        className="block size-full bg-ink object-cover"
        controls={!showButton}
        playsInline
        preload="none"
        poster={PUBLIC_FILES.filmPoster}
        width={1920}
        height={1080}
        aria-label={`The SHRON Ventures manifesto, a ${FILM.seconds}-second film`}
        onPlay={() => {
          setPlaying(true);
        }}
        onEnded={(event) => {
          event.currentTarget.load();
          setPlaying(false);
        }}
      >
        <source src={PUBLIC_FILES.film} type="video/mp4" />
        <a href={PUBLIC_FILES.film}>Download the film ({FILM.sizeLabel})</a>
      </video>
      <button
        className="group/play absolute inset-0 flex size-full cursor-pointer items-start justify-end border-0 bg-transparent p-0 text-white [font:inherit] focus-visible:outline-offset-[-6px]"
        type="button"
        aria-label={`Play the film, ${FILM.seconds} seconds`}
        hidden={!showButton}
        onClick={play}
      >
        <span className="m-[clamp(12px,3.2vw,36px)] inline-flex items-center gap-3 rounded-full bg-ink py-2.5 pr-[22px] pl-2.5 text-[clamp(0.9rem,1.4vw,1.05rem)] font-semibold text-white transition-transform duration-200 ease-[ease] group-hover/play:scale-105 group-focus-visible/play:scale-105 upto-620:gap-2 upto-620:py-1.5 upto-620:pr-3.5 upto-620:pl-1.5">
          <span
            className="relative aspect-square w-[clamp(34px,4.4vw,46px)] flex-none rounded-full bg-orange after:absolute after:top-1/2 after:left-[54%] after:-translate-1/2 after:border-y-[0.42em] after:border-l-[0.7em] after:border-y-transparent after:border-l-ink"
            aria-hidden="true"
          />
          <span className="upto-620:hidden">Play the film</span>
          <span className="font-normal text-fog tabular-nums">0:{FILM.seconds}</span>
        </span>
      </button>
    </figure>
  );
}
