import React from 'react';
import {Composition} from 'remotion';
import {Video, TOTAL_FRAMES} from './Video';

export const Root: React.FC = () => (
  <Composition id="Tokenwise" component={Video} durationInFrames={TOTAL_FRAMES} fps={60} width={2560} height={1440} />
);
