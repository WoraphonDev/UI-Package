/* app.use(GeckoUI): registers every component of this package by its name (<Button>, <Rating>, <Modal>…),
   so templates can use them without importing each one. { prefix: 'G' } gives <GButton>, <GRating>… */
import * as core from './core.js';
import * as basics from './basics.js';
import * as controls from './controls.js';
import * as forms from './forms.js';
import * as data from './data.js';
import * as actions from './actions.js';
import * as charts from './charts.js';
import * as text from './text.js';
import * as motion from './motion.js';
import * as effects from './effects.js';
import * as overlays from './overlays.js';
import * as shell from './shell.js';
import * as seo from './seo.js';

const groups = [core, basics, controls, forms, data, actions, charts, text, motion, effects, overlays, shell, seo];
const isComponent = (v) => !!v && typeof v === 'object' && (typeof v.setup === 'function' || typeof v.render === 'function') && typeof v.name === 'string';

/** Every component of the package by name: { Button, Rating, Modal, … }. */
export const components = Object.fromEntries(groups.flatMap((m) => Object.entries(m).filter(([k, v]) => /^[A-Z]/.test(k) && isComponent(v))));

/** Vue plugin: app.use(GeckoUI) or app.use(GeckoUI, { prefix: 'G' }). */
export const GeckoUI = {
  install(app, { prefix = '' } = {}) {
    for (const [name, c] of Object.entries(components)) app.component(prefix + name, c);
  },
};
