import React from 'react';
import { Composition } from 'remotion';
import { Video, DUR_S } from './Video';
import { Thumb } from './Thumb';

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUR_S * 30)} defaultProps={{ bg: true, audio: true }} />
    <Composition id="Overlay" component={Video} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUR_S * 30)} defaultProps={{ bg: false, audio: false }} />
    <Composition id="Thumb" component={Thumb} width={1280} height={720} fps={30} durationInFrames={1} />
  </>
);
