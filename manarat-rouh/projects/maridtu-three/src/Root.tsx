import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import { Thumb } from './Thumb';
import { TOTAL } from './kit';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
    <Composition id="Thumb" component={Thumb} width={1280} height={720} fps={30} durationInFrames={1} />
  </>
);
