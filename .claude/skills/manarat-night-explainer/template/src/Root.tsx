import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';

// set DUR = voice.wav duration in seconds (0.6 s lead + speech + 0.6 s tail)
const DUR = 73.55;
export const Root: React.FC = () => (
  <Composition id="Main" component={Video} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DUR * 30)} />
);
