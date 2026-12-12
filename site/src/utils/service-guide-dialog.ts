import { serviceGuideContent as content } from '../content/service-guide';
import {
  buildServiceGuideWhatsAppUrl, changeGuideNeed, changeGuideZone, getGuideScopeLabels,
  zoneFromReferral, isServiceGuideNeed, limitGuideText, optionLabel, summarizeGuide, toggleGuideScope, type ServiceGuideSelection,
} from './service-guide';
import { isWhatsAppSource, type WhatsAppSource } from './whatsapp';

const enter = 'cubic-bezier(.22,1,.36,1)';
const leave = 'cubic-bezier(.4,0,.2,1)';
const review = 5;

export function initServiceGuide(dialog: HTMLDialogElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const screens = Array.from({ length: 6 }, (_, index) => find(`[data-budget-screen="${index}"]`));
  const heading = (index: number) => screens[index].querySelector<HTMLElement>('[data-budget-heading]')!;
  const counter = find('[data-budget-counter]');
  const segments = [...dialog.querySelectorAll<HTMLElement>('[data-budget-segment]')];
  const scrollArea = find('[data-budget-scroll]');
  const back = find<HTMLButtonElement>('[data-budget-back]');
  const next = find<HTMLButtonElement>('[data-budget-continue]');
  const direct = find<HTMLAnchorElement>('[data-budget-direct]');
  const submit = find<HTMLAnchorElement>('[data-guide-whatsapp]');
  const visit = find<HTMLInputElement>('[data-ask-visit]');
  const reset = find<HTMLButtonElement>('[data-budget-reset]');
  const details = find<HTMLDetailsElement>('[data-budget-details]');
  const initialHelp = find('[data-budget-initial-help]');
  const options = [...dialog.querySelectorAll<HTMLButtonElement>('[data-question]')];
  const fields = [...dialog.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-field]')];
  const branches = [...dialog.querySelectorAll<HTMLElement>('[data-scope-branch]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 767px)');
  const root = document.documentElement;
  const animations = new Set<Animation>();

  let selection: ServiceGuideSelection = { scope: [] };
  let source: WhatsAppSource = 'orientador';
  let step = 0;
  let editing = false;
  let moving = false;
  let closing = false;
  let session = 0;
  let returnFocus: HTMLElement | null = null;
  let position = { x: 0, y: 0 };

  const assign = (node: HTMLElement, text: string) => {
    if (node.textContent !== text) node.textContent = text;
  };

  function animate(node: HTMLElement, frames: Keyframe[], duration: number, easing: string, pseudoElement?: string) {
    if (reduce.matches) return undefined;
    try {
      const motion = node.animate(frames, { duration, easing, fill: 'both', pseudoElement });
      animations.add(motion);
      return motion;
    } catch {
      return undefined;
    }
  }

  function stop(motion?: Animation) {
    if (!motion) return;
    motion.cancel();
    animations.delete(motion);
  }

  function cancelAnimations() {
    for (const motion of animations) stop(motion);
  }

  function clearErrors() {
    dialog.querySelectorAll('[aria-invalid]').forEach((node) => node.removeAttribute('aria-invalid'));
    assign(find('#budget-scope-error'), '');
    assign(find('#budget-zone-error'), '');
  }

  function syncSelections() {
    visit.checked = Boolean(selection.askVisit);
    for (const branch of branches) branch.hidden = branch.dataset.scopeBranch !== selection.need;
    if (isServiceGuideNeed(selection.need)) assign(heading(2), content.scopes[selection.need].heading);
    for (const option of options) {
      const key = option.dataset.question as 'need' | 'property' | 'scope' | 'zone' | 'term';
      const value = option.dataset.value!;
      const selected = key === 'scope'
        ? !option.closest('[hidden][data-scope-branch]') && selection.scope.includes(value)
        : selection[key] === value;
      option.setAttribute('aria-pressed', String(selected));
    }
    const other = selection.zone === 'otra';
    assign(find('[data-locality-label]'), other ? content.locality.otherLabel : content.locality.label);
    find('#budget-locality-help').hidden = !other;
    assign(find('[data-budget-safety]'), selection.need === 'falla' && selection.scope.includes('recalentamiento') ? content.safety : '');

    for (const field of fields) {
      const key = field.dataset.field as 'stage' | 'additional' | 'details' | 'locality';
      const value = field.closest('[hidden][data-scope-branch]') ? '' : selection[key] ?? '';
      if (field.value !== value) field.value = value;
    }
    assign(find('#budget-details-count'), `${Array.from(selection.details ?? '').length}/${content.details.limit}`);
  }

  function renderReview() {
    const summary = summarizeGuide(selection);
    const href = buildServiceGuideWhatsAppUrl(dialog.dataset.phone ?? '', selection, source);
    if (!summary || !href) return undefined;
    const { work, property, scope, stage, additional, details, location, term } = summary;
    const groups = [
      [work], [property],
      [scope, stage && `Etapa: ${stage}`, additional && `${additional.label}: ${additional.value}`, details && `Detalles: ${details}`],
      [location], [term],
    ];
    groups.forEach((lines, index) => {
      const node = find(`[data-budget-answer="${index}"]`);
      node.replaceChildren(...lines.filter((line): line is string => Boolean(line)).map((line) => {
        const span = document.createElement('span');
        span.textContent = line;
        return span;
      }));
    });
    return href;
  }

  function show(index: number, initial = false) {
    step = index;
    initialHelp.hidden = !(initial && step === 1);
    if (step === 2) details.open = Boolean(selection.stage || selection.additional?.trim() || selection.details?.trim());
    clearErrors();
    syncSelections();
    screens.forEach((panel, i) => {
      panel.hidden = i !== step;
      panel.inert = false;
      panel.removeAttribute('aria-hidden');
    });
    counter.textContent = step === review ? '5 de 5' : `Paso ${step + 1} de 5`;
    segments.forEach((segment, i) => { segment.dataset.active = String(i <= step); });
    back.hidden = step === 0;
    direct.hidden = step === review;
    next.hidden = step !== 2 && step !== 3;
    reset.hidden = submit.hidden = step !== review;
    if (step !== review) submit.removeAttribute('href');
    scrollArea.scrollTop = 0;
    heading(step).focus({ preventScroll: true });
  }

  async function move(index: number, forward: boolean) {
    if (moving || closing || !dialog.open) return;
    const href = index === review ? renderReview() : undefined;
    if (index === review && !href) return;
    moving = true;
    visit.disabled = true;
    submit.removeAttribute('href');
    const token = session;
    const direction = forward ? 1 : -1;
    const outgoing = screens[step];
    if (!reduce.matches && typeof outgoing.animate === 'function') {
      scrollArea.focus({ preventScroll: true });
      outgoing.inert = true;
      outgoing.setAttribute('aria-hidden', 'true');
      const exit = animate(outgoing, [
        { transform: 'translateX(0)', opacity: 1 },
        { transform: `translateX(${-direction * 18}px)`, opacity: 0 },
      ], 100, leave);
      if (exit) await exit.finished.catch(() => {});
      if (token !== session) return;
      outgoing.hidden = true;
      stop(exit);
    }
    show(index);
    const offset = index === review ? 'translateY(10px)' : `translateX(${direction * 18}px)`;
    const arrival = animate(screens[step], [
      { transform: offset, opacity: 0 }, { transform: 'translate(0)', opacity: 1 },
    ], index === review ? 300 : 160, enter);
    if (arrival) await arrival.finished.catch(() => {});
    if (token !== session) return;
    stop(arrival);
    moving = false;
    if (href) {
      submit.href = href;
      visit.disabled = false;
    }
  }

  function finishStep() {
    let target = step + 1;
    if (editing) {
      if (summarizeGuide(selection)) {
        editing = false;
        target = review;
      } else if (step === 0 && !getGuideScopeLabels(selection)) {
        target = 2;
      }
    }
    void move(target, true);
  }

  function validateContinue() {
    if (moving || closing) return;
    const scope = step === 2;
    if (scope ? getGuideScopeLabels(selection) : optionLabel(content.zones, selection.zone)) {
      finishStep();
      return;
    }
    assign(find(scope ? '#budget-scope-error' : '#budget-zone-error'), scope ? 'Seleccioná al menos una opción.' : 'Seleccioná una zona.');
    const group = scope ? find(`[data-scope-branch="${selection.need}"] [data-choice-group]`) : find('[data-choice-group="zone"]');
    group.setAttribute('aria-invalid', 'true');
    group.focus();
  }

  function openingFrames(): Keyframe[] {
    return mobile.matches
      ? [{ transform: 'translateY(24px)', opacity: .65 }, { transform: 'translateY(0)', opacity: 1 }]
      : [{ transform: 'translateY(8px) scale(.97)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }];
  }

  function syncViewport() {
    const viewport = window.visualViewport;
    if (!viewport || !mobile.matches || !dialog.open) return;
    dialog.style.setProperty('--budget-viewport-height', `${viewport.height}px`);
    dialog.style.setProperty('--budget-viewport-top', `${viewport.offsetTop}px`);
    const active = document.activeElement;
    if (active instanceof HTMLElement && scrollArea.contains(active)) active.scrollIntoView({ block: 'nearest' });
  }

  function open(link: HTMLAnchorElement, origin: WhatsAppSource) {
    session += 1;
    moving = closing = editing = false;
    source = origin;
    const initialNeed = link.dataset.budgetNeed ?? dialog.dataset.need;
    const initialZone = dialog.dataset.zone ??
      (dialog.dataset.need ? zoneFromReferral(document.referrer, location.origin) : undefined);
    selection = {
      scope: [],
      need: isServiceGuideNeed(initialNeed) ? initialNeed : undefined,
      zone: optionLabel(content.zones, initialZone) ? initialZone : undefined,
    };
    direct.href = link.href;
    returnFocus = link.dataset.budgetReturnFocus ? document.getElementById(link.dataset.budgetReturnFocus) : link;
    position = { x: window.scrollX, y: window.scrollY };
    root.style.setProperty('--budget-scroll-top', `-${position.y}px`);
    root.classList.add('budget-open');
    dialog.showModal();
    window.visualViewport?.addEventListener('resize', syncViewport);
    window.visualViewport?.addEventListener('scroll', syncViewport);
    syncViewport();
    details.open = false;
    show(selection.need ? 1 : 0, true);
    dialog.dispatchEvent(new Event('budget:open', { bubbles: true }));
    const token = session;
    dialog.dataset.motion = 'opening';
    const motion = animate(dialog, openingFrames(), 280, enter);
    if (!motion) delete dialog.dataset.motion;
    else void motion.finished.catch(() => {}).then(() => {
      stop(motion);
      if (session === token) delete dialog.dataset.motion;
    });
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    submit.removeAttribute('href');
    const style = getComputedStyle(dialog);
    const currentFrame = { transform: style.transform, opacity: Number(style.opacity) };
    const backdropOpacity = getComputedStyle(dialog, '::backdrop').opacity;
    session += 1;
    cancelAnimations();
    dialog.dataset.motion = 'closing';
    const motion = animate(dialog, [currentFrame, openingFrames()[0]], 200, leave);
    const backdrop = motion && animate(dialog, [{ opacity: Number(backdropOpacity) }, { opacity: 0 }], 200, leave, '::backdrop');
    if (motion) await motion.finished.catch(() => {});
    dialog.close();
    stop(motion);
    stop(backdrop);
  }

  document.querySelectorAll<HTMLAnchorElement>('a[data-budget-source]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', (event) => {
      const origin = link.dataset.budgetSource;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !isWhatsAppSource(origin)) return;
      event.preventDefault();
      if (!dialog.open) open(link, origin);
    });
  });

  for (const option of options) {
    option.addEventListener('pointerdown', () => { option.dataset.pointer = ''; });
    for (const event of ['pointerup', 'pointerleave', 'pointercancel']) {
      option.addEventListener(event, () => { delete option.dataset.pointer; });
    }
    option.addEventListener('click', () => {
      if (moving || closing || !screens[step].contains(option)) return;
      const { question, value } = option.dataset;
      if (!value) return;
      if (question === 'need' && isServiceGuideNeed(value) && value !== selection.need) {
        selection = changeGuideNeed(selection, value);
        details.open = false;
      }
      if (question === 'property') selection.property = value;
      if (question === 'term') selection.term = value;
      if (question === 'scope' && isServiceGuideNeed(selection.need)) selection.scope = toggleGuideScope(selection.need, selection.scope, value);
      if (question === 'zone') selection = changeGuideZone(selection, value);
      syncSelections();
      clearErrors();
      if (question !== 'zone' && question !== 'scope') finishStep();
    });
  }

  for (const field of fields) {
    field.addEventListener('input', () => {
      const key = field.dataset.field as 'stage' | 'additional' | 'details' | 'locality';
      const value = field.dataset.limit ? limitGuideText(field.value, Number(field.dataset.limit)) : field.value;
      if (field.value !== value) field.value = value;
      selection[key] = value;
      if (key === 'details') assign(find('#budget-details-count'), `${Array.from(value).length}/${content.details.limit}`);
    });
    if (field instanceof HTMLInputElement) field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) event.preventDefault();
    });
  }

  visit.addEventListener('change', () => {
    if (moving || closing || step !== review || !dialog.open) return;
    selection.askVisit = visit.checked;
    const href = buildServiceGuideWhatsAppUrl(dialog.dataset.phone ?? '', selection, source);
    if (href) submit.href = href;
  });
  next.addEventListener('click', validateContinue);
  back.addEventListener('click', () => {
    if (moving || closing || step === 0) return;
    editing = false;
    void move(step - 1, false);
  });
  dialog.querySelectorAll<HTMLElement>('[data-budget-edit]').forEach((button) => button.addEventListener('click', () => {
    if (moving || closing) return;
    editing = true;
    void move(Number(button.dataset.budgetEdit), false);
  }));
  reset.addEventListener('click', () => {
    if (moving || closing) return;
    selection = { scope: [] };
    editing = false;
    void move(0, false);
  });
  find('[data-budget-close]').addEventListener('click', () => { void close(); });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    void close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, summary')]
      .filter((node) => !node.matches(':disabled') && !node.closest('[inert]') &&
        !node.matches('details:not([open]) .budget-details-content *') && node.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    const target = document.activeElement;
    if (event.shiftKey && target === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && target === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  reduce.addEventListener('change', () => { if (reduce.matches) cancelAnimations(); });

  dialog.addEventListener('close', () => {
    session += 1;
    cancelAnimations();
    delete dialog.dataset.motion;
    window.visualViewport?.removeEventListener('resize', syncViewport);
    window.visualViewport?.removeEventListener('scroll', syncViewport);
    dialog.style.removeProperty('--budget-viewport-height');
    dialog.style.removeProperty('--budget-viewport-top');
    root.classList.remove('budget-open');
    root.style.removeProperty('--budget-scroll-top');
    window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
    returnFocus?.focus({ preventScroll: true });
    selection = { scope: [] };
    submit.removeAttribute('href');
    syncSelections();
    dialog.querySelectorAll('[data-budget-answer]').forEach((node) => node.replaceChildren());
    dialog.dispatchEvent(new Event('budget:close', { bubbles: true }));
  });
}
