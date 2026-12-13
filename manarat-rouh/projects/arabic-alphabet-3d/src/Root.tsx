import React from 'react';
import {Composition, Still} from 'remotion';
import {AlphabetShort, FPS, TOTAL_FRAMES} from './Video';
import {Cover, Thumb} from './Stills';
import {Banner, BrandBoard, LogoHorizontal, ProfileLogo, Watermark} from './Brand';
import {AlphabetBalloons, BALLOON_FRAMES, CoverBalloons, ThumbBalloons} from './Balloons';

export const Root: React.FC = () => (
  <>
    <Composition id="AlphabetShort" component={AlphabetShort} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
    <Still id="Thumb" component={Thumb} width={1280} height={720} />
    <Composition id="AlphabetBalloons" component={AlphabetBalloons} durationInFrames={BALLOON_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="CoverBalloons" component={CoverBalloons} width={1080} height={1920} />
    <Still id="ThumbBalloons" component={ThumbBalloons} width={1280} height={720} />
    <Still id="ProfileLogo" component={ProfileLogo} width={800} height={800} />
    <Still id="Watermark" component={Watermark} width={300} height={300} />
    <Still id="LogoHorizontal" component={LogoHorizontal} width={2000} height={760} />
    <Still id="Banner" component={Banner} width={2560} height={1440} />
    <Still id="BrandBoard" component={BrandBoard} width={1920} height={1080} />
  </>
);
