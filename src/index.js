import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { Video, FPS, FRAMES } from './Video';

const Root = () => (
  <Composition id="ShrinkFilm" component={Video} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
);

registerRoot(Root);
