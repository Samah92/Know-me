import React from 'react';
import {Composition, Still} from 'remotion';
import {Story, Cover, Thumb} from './Story';
import {TOTAL, FPS} from './timeline';
export const Root: React.FC = () => <>
  <Composition id="Main" component={Story} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL}/>
  <Still id="Cover" component={Cover} width={1080} height={1920}/>
  <Still id="Thumb" component={Thumb} width={1280} height={720}/>
</>;
