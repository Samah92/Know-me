import React from 'react';
import { Composition, Still } from 'remotion';
import { Video } from './Video';
import { Cover } from './Stills';
import { DURATION } from './Scene';
export const Root = () => (
  <>
    <Composition id="main" component={Video} durationInFrames={DURATION * 30} fps={30} width={1080} height={1920} />
    <Still id="cover" component={Cover} width={1080} height={1920} />
  </>
);
