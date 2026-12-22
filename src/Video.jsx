import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { createFilm } from './engine/film';

export const FPS = 30;
export const FRAMES = 17005; // 30.8 s: ends in the pause after "He just licks your hand."

export const Video = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvas = useRef(null);
  const film = useRef(null);

  // Drawn synchronously from the frame number alone, so any worker can render any frame.
  useLayoutEffect(() => {
    if (!film.current) film.current = createFilm(canvas.current);
    film.current.render(frame / fps);
  }, [frame, fps]);

  useLayoutEffect(() => () => {
    film.current?.dispose();
    film.current = null;
  }, []);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={canvas} width={width} height={height} style={{ width: '100%', height: '100%' }} />
      <Audio src={staticFile('voiceover.mp3')} />
    </AbsoluteFill>
  );
};
