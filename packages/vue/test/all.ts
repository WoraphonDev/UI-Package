import basics from './basics.fixtures';
import seo from './seo.fixtures';
import controls from './controls.fixtures';
import forms from './forms.fixtures';
import data from './data.fixtures';
import actions from './actions.fixtures';
import charts from './charts.fixtures';
import text from './text.fixtures';
import motion from './motion.fixtures';
import effects from './effects.fixtures';
import overlays from './overlays.fixtures';
import shell from './shell.fixtures';
import type { Fixture } from './fixture';

export const groups: Record<string, Fixture[]> = { basics, controls, forms, data, actions, charts, text, motion, effects, overlays, shell, seo };
export default Object.values(groups).flat();
