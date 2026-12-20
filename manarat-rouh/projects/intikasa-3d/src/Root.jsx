import React from 'react';
import { Composition, Still } from 'remotion';
import { Video } from './Video';
import { Cover, Thumb } from './Stills';
export const Root = () => (
  <>
    <Composition id="main" component={Video} durationInFrames={13893} fps={30} width={1080} height={1920} />
    <Still id="cover" component={Cover} width={1080} height={1920} />
    <Still id="thumb" component={Thumb} width={1280} height={720} />
  </>
);
