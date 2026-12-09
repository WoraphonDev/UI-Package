/* bindAll(root): wire every kind of control inside root, including the button binders (copy, like, bell, listing,
   seller, quantity, toggle group, follow, resend) and what other packages plug in with enhance(). Its own file, so a
   page that never calls bindAll() does not ship those binders. index.js re-exports everything in this file. */
import { lift, magnetic } from '@gecko-ui-kit/motion';
import { bindSeg, bindTabs, bindChips, bindSwitches, bindChecks, bindRanges, bindSwatches } from './core.js';
import { bindOtp as _bindOtp } from './otp.js';
import { bindLikes as _bindLikes } from './like.js';
import { bindBells as _bindBells } from './bell.js';
import { bindCopies as _bindCopies } from './copy.js';
import { bindListings as _bindListings } from './listing.js';
import { bindSellers as _bindSellers } from './seller.js';
import { bindQtys as _bindQtys } from './qtybutton.js';
import { bindToggleGroups as _bindToggleGroups } from './togglegroup.js';
import { bindFollows as _bindFollows } from './follow.js';
import { bindResends as _bindResends } from './resend.js';

/** Extra binders other packages plug in (e.g. @gecko-ui-kit/overlays upgrades <select> into an animated dropdown). */
export const enhancers = [];
export const enhance = (fn) => { if (!enhancers.includes(fn)) enhancers.push(fn); };
/** Run the kit's own button binders (copy, like, bell, listing, seller, quantity, toggle group, follow, resend), then the plugged-in enhancers.
   Called from bindAll() rather than registered when the file loads, so an app that never calls bindAll() does not ship them. */
export const runEnhancers = (root) => {
  _bindCopies(root); _bindLikes(root); _bindBells(root); _bindListings(root); _bindSellers(root);
  _bindQtys(root); _bindToggleGroups(root); _bindFollows(root); _bindResends(root);
  enhancers.forEach((fn) => fn(root));
};
/** Wire everything inside root. handlers: { seg, tabs, chips, sw, chk, otp } */
export const bindAll = (root, h = {}) => { bindSeg(root, h.seg); bindTabs(root, h.tabs); bindChips(root, h.chips); bindSwitches(root, h.sw); bindChecks(root, h.chk); _bindOtp(root, h.otp); bindRanges(root); bindSwatches(root); lift(root); magnetic(root); runEnhancers(root); };
