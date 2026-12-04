import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';

// voice.wav = 73.55 s (0.6 s lead + 72.35 s speech + 0.6 s tail)
export const Root: React.FC = () => (
  <Composition id="Ghaflat" component={Video} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(73.55 * 30)} />
);
