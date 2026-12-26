import React from 'react';
import {Composition, Still} from 'remotion';
import {Quiz, Cover, Thumb} from './Quiz';
import {TOTAL, FPS} from './timeline';
export const Root: React.FC = () => <>
  <Composition id="Main" component={Quiz} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL}/>
  <Still id="Cover" component={Cover} width={1080} height={1920}/>
  <Still id="Thumb" component={Thumb} width={1280} height={720}/>
</>;
