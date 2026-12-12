/* @gecko-ui-kit/components — HTML builders + behaviours.
   Builders return HTML strings (drop them into innerHTML). After inserting, call bindAll(root)
   to wire up segmented controls, switches, checkboxes, tabs and hover effects, and
   animateBits(root) to play meters, rings, steps and count-ups. */
export * from './src/core.js';
export * from './src/bindall.js';
/** Data grid: search, filter, sort, pages and edit-in-place. See src/grid.js. */
export { grid } from './src/grid.js';
/** Booking timeline: rows × days, bars you drag, stretch and undo. See src/timeline.js. */
export { timeline } from './src/timeline.js';
/** Swipe actions: slide a list row to show buttons behind it; a long swipe runs the edge one. See src/swipe.js. */
export { swipeItem, swipeActions } from './src/swipe.js';
/** Date range picker: a month calendar for one date or a start and an end. See src/daterange.js. */
export { dateRange, formatRange } from './src/daterange.js';
/** Kanban board: drag cards between columns and up and down, with limits and keyboard moves. See src/kanban.js. */
export { kanban } from './src/kanban.js';
/** Signature pad: sign with a finger, pen or mouse; undo, clear, replay, PNG/SVG/JSON. See src/signature.js. */
export { signaturePad } from './src/signature.js';

export { photoUpload } from './src/upload.js';

export { multiSelect } from './src/multiselect.js';

export { timePicker, formatTime } from './src/timepicker.js';

export { stepper } from './src/stepper.js';
/** Notification feed: grouped by day, unread dots, mark all as read, new ones slide in, row buttons. See src/notifications.js. */
export { notifications } from './src/notifications.js';
/** Accordion: headings that open to show more; one or many open, find-in-page, filter with highlights. See src/accordion.js. */
export { accordion } from './src/accordion.js';
/** Rating: pick or show a score with stars or hearts; halves, hover preview, drag on touch, partial fill read-only. See src/rating.js. */
export { rating } from './src/rating.js';
/** Carousel: swipe, drag or step through slides; stretchy dots that fill with autoplay; peek and focus looks. See src/carousel.js. */
export { carousel } from './src/carousel.js';
/** Tree view: nested items that open and close; stretchy selection, tri-state checkboxes, lazy branches, filter. See src/tree.js. */
export { tree } from './src/tree.js';
/** Range slider: two thumbs on one track; drag either, press the track or drag the middle; optional histogram, marks and number boxes. See src/rangeslider.js. */
export { rangeSlider } from './src/rangeslider.js';
/** Tags input: type or paste words and each becomes a tag; suggestions, max, no repeats, validate. See src/tagsinput.js. */
export { tagsInput } from './src/tagsinput.js';
/** Pagination: page numbers or “Page 3 of 24”, a stretchy current-page highlight, “21–30 of 240” and a page-size list. See src/pagination.js. */
export { pagination, pageWindow } from './src/pagination.js';
/** Breadcrumbs: the path to the current page; long paths fold into “…”, a new path slides in like a route change. See src/breadcrumbs.js. */
export { breadcrumbs } from './src/breadcrumbs.js';
/** Navbar: the bar across the top of a website: logo, links with a pill on the current one, search, currency / language, theme, alerts, a call to action and the account menu; three looks (row, tabs, icons) that fold into a sheet when the bar is narrow. See src/navbar.js. */
export { navbar } from './src/navbar.js';
/** combobox(el, { options | source, value, clearable, allowCustom, minChars, … }) — type to search, pick one; ARIA 1.2 combobox with a stretchy highlight. */
export { combobox } from './src/combobox.js';
/** fileDrop(el, { accept, multiple, maxSize, maxFiles, upload, auto, compact, … }) — a drop zone with a row per file, progress, retry and reasons. */
export { fileDrop } from './src/filedrop.js';
/** Skeleton: grey placeholders (list, cards, text, table or your own data-sk markup) with one shared shimmer; reveal() cross-fades into the content. See src/skeleton.js. */
export { skeleton, skeletonHtml } from './src/skeleton.js';
/** Alert / banner: a message in the page (info, good, warn, bad); grows open, update() changes it in place, close() folds it away. See src/alert.js. */
export { alert } from './src/alert.js';
/** Line / area chart: lines draw in, crosshair + tooltip snap to points, legend toggles rescale, update() morphs. See src/linechart.js. */
export { lineChart } from './src/linechart.js';
/** Virtual list: thousands of rows with only the visible ones in the page; fixed or measured rows, listbox keys, smooth scrollTo. See src/virtuallist.js. */
export { virtualList } from './src/virtuallist.js';
/** Month calendar: events as chips and bars across days, “+2 more”, drag to another day, sliding months. See src/calendar.js. */
export { calendar } from './src/calendar.js';
/** Wizard: a form in steps; panels slide, the progress line fills, Next checks each step (async too), a success panel draws its tick. See src/wizard.js. */
export { wizard } from './src/wizard.js';
/** Donut chart: slices draw in one by one, hover / focus lifts a slice and shows its share in the middle, set() morphs. See src/donut.js. */
export { donut } from './src/donut.js';
/** Goal gauge: half-circle dial, the arc fills, the needle swings with an overshoot and the number counts; set() swings from where it is. See src/gauge.js. */
export { gauge } from './src/gauge.js';
/** Password strength: bars that fill and change colour, rules that tick off, a padlock that clicks shut; passwordToggle is the show / hide eye. See src/password.js. */
export { passwordMeter, passwordToggle } from './src/password.js';
/** Sign in / create account card: sliding switch, fields that grow in for sign-up, strength meter, rolling submit label, checks + shake, busy spinner. See src/authform.js. */
export { authForm } from './src/authform.js';
/** Form: wires a <form> you wrote: checks fields (HTML attributes, your checks, a Zod/Standard Schema), errors under each field, busy button, no double send, your function or fetch. checkValues() runs the same checks on a server. See src/form.js. */
export { form, checkValues, issuesToErrors } from './src/form.js';
/** spinner({ size, tone, speed, track, label, stack, words, decorative }) — orbit loader HTML: a comet with a glowing head circles a ring (pure CSS, breathes under reduced motion). See src/spinner.js. */
export { spinner } from './src/spinner.js';
/** Calendar heatmap: busy days as shaded squares (weeks × weekdays), a gliding hover card, grid keys, set() re-shades in a ripple. See src/heatmap.js. */
export { heatmap } from './src/heatmap.js';
/** Leaderboard: ranked rows with bars; set() glides rows to their new ranks, counts numbers, flashes climbers (“▲2”). See src/leaderboard.js. */
export { leaderboard } from './src/leaderboard.js';
/** Code field (one-time code / PIN). See src/otp.js. */
export { otp, bindOtp, otpState, otpClear, otpValue } from './src/otp.js';
/** Radio cards: a radio group drawn as cards (title, description, price, icon, badge); the picked one rings and its tick pops in; arrow keys like native radios. See src/radiocards.js. */
export { radioCards } from './src/radiocards.js';
/** Pricing toggle: plan cards under a billing-period switch; prices roll (odometer) or count to the new period, old price crossed out, “Save 20%” badge. See src/pricing.js. */
export { pricingToggle } from './src/pricing.js';
/** Email subscribe: floating-label email field + button; checks as you type, shakes when wrong, busy spinner, then the button grows into the thank-you message. See src/subscribe.js. */
export { subscribeForm } from './src/subscribe.js';

/** Activity timeline: events on a line that draws down, rows rise in; add() pushes a new one in at the top. See src/activity.js. */
export { activity } from './src/activity.js';

/** Typing indicator: three bouncing dots in a bubble with optional “Name is typing…”, soft pop in and out. See src/typing.js. */
export { typing } from './src/typing.js';

/** Before / after: two pictures with a divider you drag (or move with the keys) to wipe between them. See src/beforeafter.js. */
export { beforeAfter } from './src/beforeafter.js';
/** Like & bookmark: an aria-pressed icon button (heart, star or bookmark) that pops and bursts when it turns on, with a rolling count; bindAll wires .gk-lk buttons. See src/like.js. */
export { likeBtn, likeButton, bindLikes } from './src/like.js';
/** Notification bell: a role="switch" that rings the bell when turned on and draws a slash across it when off. See src/bell.js. */
export { bellBtn, bellSwitch, bindBells } from './src/bell.js';
/** Pay button: the busy-state button for checkout — a card swipes through, "Processing", then "Paid" with a tick (or "Try again"), announced. See src/pay.js. */
export { payBtn, payButton } from './src/pay.js';
/** Speed dial: a floating + button that fans out labelled actions (aria-expanded, Escape / outside click, arrow keys). See src/speeddial.js. */
export { speedDial } from './src/speeddial.js';
/** Copy button: copies a text, the icon turns into a drawn tick and "Copy" rolls to "Copied"; copyField() shows the text in a box with the button; bindAll wires .gk-copy buttons. See src/copy.js. */
export { copyBtn, copyField, copyButton, bindCopies, writeClipboard } from './src/copy.js';
/** Inline edit: click a text to change it right there (Enter saves, Esc cancels); async save with a spinner, refusals shake. See src/inlineedit.js. */
export { inlineEdit } from './src/inlineedit.js';
/** Mention input: type @ in a text box and pick a person from a list under the caret; names become tinted pills. See src/mention.js. */
export { mentionInput } from './src/mention.js';
/** Money and phone fields that format while you type (1,250.00 · 081-234-5678) and keep the caret in place. See src/formatinput.js. */
export { moneyInput, phoneInput } from './src/formatinput.js';
/** Countdown: days / hours / minutes / seconds to a moment; each digit drops in like a station board, warm in the last minute. See src/countdown.js. */
export { countdown } from './src/countdown.js';
/** Status tracker: stages of something on its way (Booked → Picked up → In use → Returned); ticks behind, a breathing dot on the current stage, the line fills and the dot travels on set(id); late / problem notes; row or list by width. See src/tracker.js. */
export { tracker } from './src/tracker.js';
/** Segmented progress: story-style bars ("Step 2 of 4"); finished full, current filling (to a fraction or over `duration` with pause / play), a rolling label, tap a bar to jump. See src/segprogress.js. */
export { segProgress } from './src/segprogress.js';
/** Completeness card: "Profile 60% complete" ring that counts, weighted items (done ones ticked and struck, missing ones call onPick), next-best hint, confetti and a fold to a "Complete" badge at 100%. See src/completeness.js. */
export { completeness } from './src/completeness.js';
/** Goal / budget bar: an amount counting toward a target with milestone markers that light up, an "expected by today" ghost, goal mode celebrates past the target, budget mode turns amber / red with the overflow striped past the line. See src/goalbar.js. */
export { goalBar } from './src/goalbar.js';
/** Upload queue: a panel for many uploads from any source; a few run at a time, the rest wait; header with total %, speed, time left, pause / resume / cancel all; per-row pause, retry, remove; finished rows fold into a “5 done” group. See src/uploadqueue.js. */
export { uploadQueue } from './src/uploadqueue.js';
/** Usage bar: one bar of coloured parts (Photos, Video…) with a legend and “2.4 GB of 15 GB used · 12.6 GB left”; parts grow in one after another, a legend item lights up its part, warm near the limit, red over it; format() for non-bytes. See src/usagebar.js. */
export { usageBar, formatBytes } from './src/usagebar.js';
/** Time left: a ring that empties between a start and an end with the time left in the middle (2h 15m → 14:59 → 0:45), warm near the end, then counts the time late (+12m) on a red ring; update({ end }) sweeps it back. See src/timeleft.js. */
export { timeLeft } from './src/timeleft.js';
/** Chat: bubbles grouped by person, sending / sent / read ticks, retry, typing dots, a growing box to write in. See src/chat.js. */
export { chat } from './src/chat.js';
/** Compare table: plans in columns, a band that glides to the column you point at, ticks that draw in, one plan at a time on phones. See src/compare.js. */
export { compareTable } from './src/compare.js';
/** Inspection pins: tap a picture to drop numbered damage pins (kind, note, photo), drag them, list beside; pickup vs return stages, % positions. See src/inspect.js. */
export { inspectPins } from './src/inspect.js';
/** Price summary: rate × units, extras (tickable), discount, fee, deposit and total; amounts roll and lines grow in / fold away when anything changes. See src/pricesummary.js. */
export { priceSummary } from './src/pricesummary.js';
/** Checklist: sub-tasks with a drawn strike-through, progress bar and rolling count, drag / Alt+arrow reorder, inline add / edit / delete, folded done group. See src/checklist.js. */
export { checklist } from './src/checklist.js';
/** Gantt chart: tasks against days with progress, milestones, groups, today line and finish→start arrows; drag / stretch bars (snaps to days), push or warn on dependencies. See src/gantt.js. */
export { gantt } from './src/gantt.js';
/** Ad slot: a place for an ad that keeps its size from the start, loads when scrolled near behind a shimmer, falls back to a house ad or folds away, and reports viewable impressions and clicks. See src/adslot.js. */
export { adSlot } from './src/adslot.js';
/** Listing card: an item for rent with swipeable photos, price per day, stars, place, a save heart and Promoted / Instant book tags; the whole card is one link; bindAll wires .gk-lst cards. See src/listing.js. */
export { listingCard, bindListing, bindListings } from './src/listing.js';
/** Listing grid: listing cards with an infeed ad every few cards, more pages loaded near the end behind skeleton cards, new cards rising in. See src/listinggrid.js. */
export { listingGrid } from './src/listinggrid.js';
/** Boost picker: promotion packages with a stretchy rim that follows the choice, start / end dates, a pay button and a live listing preview that gains its Promoted tag. See src/boost.js. */
export { boostPicker } from './src/boost.js';
/** Ad booking: pick a spot on a small page map, days on a calendar with sold-out / "1 left" days, and a total that rolls; onBook may be async. See src/adbooking.js. */
export { adBooking } from './src/adbooking.js';
/** Review summary: big average with stars filled to the fraction, five bars that grow into view and filter by stars when tapped, sub-score meters. See src/reviews.js. */
export { reviewSummary } from './src/reviews.js';
/** Photo order: a listing's photos in a grid; drag (or Alt + arrows) to reorder, the first is the cover, remove with Undo, per-photo upload bar and Retry. See src/photoorder.js. */
export { photoOrder } from './src/photoorder.js';
/** Ad stats: impressions, clicks, click rate, spend and cost per click that count up with ▲ / ▼ vs the last period, a daily chart that draws in, campaign days and status. See src/adstats.js. */
export { adStats } from './src/adstats.js';
/** Book bar: a bar fixed to the bottom of a phone screen with the price, the dates (or "Add dates") and "Book · ฿1,000"; it rises when the booking box scrolls away and sinks when it is back; amounts roll; busy → tick. See src/bookbar.js. */
export { bookBar } from './src/bookbar.js';
/** Booking request: the owner's card for a rental request (renter, listing, dates, earnings, message) with a bar draining to the answer-by time; Accept → a green band and a drawn tick, Decline → reason chips; Expired. See src/bookingrequest.js. */
export { bookingRequest } from './src/bookingrequest.js';
/** Compare tray: a tray that rises from the bottom as listings are picked; add(item, fromEl) flies the photo in an arc into the next place, full → shake + note, × slides the rest along, "Compare 3". See src/comparetray.js. */
export { compareTray } from './src/comparetray.js';
/** Saved search: a "Save search" bell button that stretches into a panel (filters, how often, name), then shrinks back to "Alert on · Daily" with a ring of the bell; reopen to change or turn off. See src/savedsearch.js. */
export { savedSearch } from './src/savedsearch.js';
/** Make an offer: the asking price, an offer field with − / + and −5/−10/−15 % chips, a likely → unlikely bar with a gliding marker and words, the total rolling; Send → sent / countered / accepted / declined. See src/offer.js. */
export { offerBox } from './src/offer.js';
/** Slot bid: a ranked ad spot ladder (#1, #2… with the other bids and views a day); your row slides past the others as the bid changes, "฿21 more for #1" with a one-tap bump, days × bid rolls. See src/slotbid.js. */
export { slotBid } from './src/slotbid.js';
/** Seller badge: photo or initials, name, a Verified seal, a "Top lender" tag, rating, rentals, reply time; row or card (Contact + Follow); bindAll wires .gk-slr. See src/seller.js. */
export { sellerBadge, bindSeller, bindSellers } from './src/seller.js';
/** Quantity button: "Add" stretches open into − 1 + (the number rolls); at the lowest amount the − is a bin that folds it back; bindAll wires .gk-qty. See src/qtybutton.js. */
export { qtyBtn, qtyButton, bindQtys } from './src/qtybutton.js';
/** Swipe to confirm: drag a handle along a track to the end (fill follows, words fade); early release springs back; busy, then a drawn tick and "Confirmed"; keyboard: hold Space or press →. See src/swipeconfirm.js. */
export { swipeConfirm } from './src/swipeconfirm.js';
/** Toggle group: joined buttons that stay pressed — one at a time (a highlight slides between them) or many (pressed neighbours join); arrow keys, aria-pressed; bindAll wires .gk-tg. See src/togglegroup.js. */
export { toggleGroup, toggleGroupHtml, bindToggleGroups } from './src/togglegroup.js';
/** Follow button: "Follow" → "Following" with a drawn tick and a gliding width, "Unfollow" on hover / focus, a rolling count, async undo with a shake; bindAll wires .gk-fol. See src/follow.js. */
export { followBtn, followButton, bindFollows } from './src/follow.js';
/** Resend countdown: "Resend code" that rests after a press ("Resend in 0:30", the digits roll, a line drains), then pops back; async send with a spinner; bindAll wires .gk-resend. See src/resend.js. */
export { resendBtn, resendButton, bindResends } from './src/resend.js';
/** Back to top: a round floating button with a ring that fills as you scroll; glides the window (or a scrolling box) back up and lands the focus there. See src/backtotop.js. */
export { backToTop } from './src/backtotop.js';
/** Glow button: .gk-btn--glow (a streak of light laps the edge, a halo on hover / focus) and .gk-btn--glow-soft on any .gk-btn; glowBtn() writes one; glow(el) turns the streak towards the pointer. See src/glow.js. */
export { glowBtn, glow } from './src/glow.js';
/** Bring HTML drawn on a server to life: island(name, opts) writes a placeholder, hydrate(root) builds each piece in the browser, fetching its code only when the page has it. See src/hydrate.js. */
export { hydrate, island, HYDRATE_NAMES } from './src/hydrate.js';
/** SEO and sharing: metaTags(meta) writes the <head> tags on a server, setMeta(meta) updates them in the browser, jsonLd(data) and schema.product / breadcrumbs / review / faq / organization / website give structured data. See src/seo.js. */
export { metaTags, metaList, setMeta, jsonLd, schema } from './src/seo.js';
/** Image: img({ src, alt, width, height, sizes, priority, placeholder }) keeps its space, loads lazily, and with setImageLoader(loaders.cloudflare()) gives every photo of the kit a srcset. See src/img.js. */
export { img, imgSrc, imgSet, imgPreload, setImageLoader, getImageLoader, loaders, IMG_WIDTHS } from './src/img.js';
/** Formatters that follow setLocale(): format.money / number / percent / date / time / range / relative / duration / bytes / list (Thai: พ.ศ. years). See src/format.js. */
export { format } from './src/format.js';
/** Safe HTML from user data: html`<b>${name}</b>` escapes every value; raw(markup) marks your own HTML. See src/safe.js. */
export { html, raw, isSafeHtml, strictHtml, isStrictHtml, htmlIn } from './src/safe.js';
export { email, EMAIL_THEME } from './src/email.js';
