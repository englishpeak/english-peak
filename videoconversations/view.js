const CATALOGUE = '/videoconversations';
const STAGES = [
  { label: 'Warm-up', content: 'warmUp', item: 'Question' },
  { label: 'Vocabulary', content: 'vocabulary', item: 'Expression' },
  { label: 'Watch the video' },
  { label: 'Discussion', content: 'discussion', item: 'Question' },
];

export function mountCatalogue(screen, conversations) {
  screen.innerHTML = `
    <div class="vc-wrap">
      <header class="vc-catalogue-header">
        <h1 class="vc-title">Video Conversations</h1>
        <p>Real stories. Real English. Real conversations.</p>
      </header>
      <div class="vc-catalogue"></div>
      <template>
        <article class="vc-catalogue-card ep-card">
          <div class="vc-poster"><img alt="" decoding="async"></div>
          <div class="vc-catalogue-copy">
            <p class="vc-number"></p>
            <h2></h2>
            <p class="vc-meta"></p>
            <p class="vc-topics"></p>
            <a class="vc-button vc-primary">Start Conversation</a>
          </div>
        </article>
      </template>
    </div>`;

  const catalogue = screen.querySelector('.vc-catalogue');
  const template = screen.querySelector('template');
  const topicList = new Intl.ListFormat('en-GB');
  for (const { id, title, level, filmDuration, topics, thumbnail } of conversations) {
    const card = template.content.cloneNode(true);
    const image = card.querySelector('img');
    image.addEventListener('error', () => { image.hidden = true; });
    image.src = thumbnail;
    card.querySelector('.vc-number').textContent = `Conversation ${id}`;
    card.querySelector('h2').textContent = title;
    card.querySelector('.vc-meta').textContent = `${level} · ${filmDuration}`;
    card.querySelector('.vc-topics').textContent = `${topicList.format(topics)}.`;
    const link = card.querySelector('a');
    link.href = `${CATALOGUE}/${id}`;
    link.setAttribute('aria-label', `Start Conversation ${id}, ${title}`);
    catalogue.append(card);
  }
  template.remove();
}

export function mountLesson(screen, lesson) {
  screen.innerHTML = `
    <div class="vc-wrap vc-lesson">
      <header class="vc-lesson-header">
        <a class="vc-back" href="${CATALOGUE}">← Back to Conversations</a>
        <h1 class="vc-title"></h1>
        <p class="vc-meta"></p>
      </header>
      <nav class="vc-stages" aria-label="Lesson stages"></nav>
      <div id="vc-stage-panel"></div>
      <nav class="vc-stage-controls" aria-label="Stage navigation">
        <button type="button" class="vc-button" data-previous-stage>Previous stage</button>
        <span role="status" class="vc-counter" data-stage-counter></span>
        <button type="button" class="vc-button" data-next-stage>Next stage</button>
      </nav>
    </div>`;

  screen.querySelector('h1').textContent = lesson.title;
  screen.querySelector('.vc-meta').textContent = `Conversation ${lesson.id} · ${lesson.level} · ${lesson.lessonDuration}`;
  const navigation = screen.querySelector('.vc-stages');
  const counter = screen.querySelector('[data-stage-counter]');
  const panel = screen.querySelector('#vc-stage-panel');
  const previous = screen.querySelector('[data-previous-stage]');
  const next = screen.querySelector('[data-next-stage]');
  const positions = STAGES.map(() => 0);
  let stageIndex;

  const stageButtons = STAGES.map(({ label }, index) => {
    const button = document.createElement('button');
    button.className = 'vc-stage-button';
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => showStage(index));
    navigation.append(button);
    return button;
  });

  function showStage(index, focus = false) {
    if (index === stageIndex) return;
    if (stageIndex !== undefined) stageButtons[stageIndex].removeAttribute('aria-current');
    stageIndex = index;
    const stage = STAGES[index];
    stageButtons[index].setAttribute('aria-current', 'step');
    counter.textContent = `Stage ${index + 1} of ${STAGES.length}`;
    previous.disabled = index === 0;
    next.disabled = index === STAGES.length - 1;

    if (stage.content) renderItems(panel, stage, lesson[stage.content], positions, index);
    else renderVideo(panel, lesson, () => showStage(index + 1, true));
    if (focus) stageButtons[index].focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  previous.addEventListener('click', () => showStage(stageIndex - 1, true));
  next.addEventListener('click', () => showStage(stageIndex + 1, true));
  showStage(0);
}

function renderItems(panel, stage, items, positions, index) {
  const vocabulary = stage.content === 'vocabulary';
  panel.innerHTML = `
    <section class="vc-prompt ep-card${vocabulary ? '' : ' vc-question-card'}" aria-label="${stage.label}">
      <div class="vc-prompt-body">
        <div class="vc-prompt-heading" aria-live="polite" aria-atomic="true">
          <p class="vc-counter"></p>
          <h2></h2>
        </div>
        ${vocabulary ? `
          <div class="vc-vocabulary-controls" role="group" aria-label="Vocabulary details">
            <button type="button" class="vc-button" aria-expanded="false" aria-controls="vc-definition" data-detail="definition">Show definition</button>
            <button type="button" class="vc-button" aria-expanded="false" aria-controls="vc-example" data-detail="example">Show example</button>
          </div>
          <p class="vc-definition" id="vc-definition" hidden></p>
          <p class="vc-example" id="vc-example" hidden><span>Example</span> <em></em></p>` : ''}
      </div>
      <nav class="vc-item-controls" aria-label="${stage.item} navigation">
        <button type="button" class="vc-button">Previous ${stage.item.toLowerCase()}</button>
        <button type="button" class="vc-button">Next ${stage.item.toLowerCase()}</button>
      </nav>
      <a class="vc-button vc-primary vc-finish" href="${CATALOGUE}" hidden>Back to Conversations</a>
    </section>`;

  const [previous, next] = panel.querySelectorAll('.vc-item-controls button');
  const finish = panel.querySelector('.vc-finish');
  const title = panel.querySelector('h2');
  const counter = panel.querySelector('.vc-counter');
  const definition = panel.querySelector('.vc-definition');
  const example = panel.querySelector('.vc-example em');
  const detailButtons = panel.querySelectorAll('[data-detail]');

  function setDetailVisibility(button, visible) {
    const detail = panel.querySelector(`#${button.getAttribute('aria-controls')}`);
    detail.hidden = !visible;
    button.setAttribute('aria-expanded', String(visible));
    button.textContent = `${visible ? 'Hide' : 'Show'} ${button.dataset.detail}`;
  }

  for (const button of detailButtons) {
    button.addEventListener('click', () => setDetailVisibility(button, button.getAttribute('aria-expanded') === 'false'));
  }

  function showItem() {
    const position = positions[index];
    const item = items[position];
    const focused = document.activeElement;
    counter.textContent = `${stage.item} ${position + 1} of ${items.length}`;
    title.textContent = vocabulary ? item.expression : item;
    if (vocabulary) {
      detailButtons.forEach(button => setDetailVisibility(button, false));
      definition.textContent = item.definition;
      example.textContent = item.example;
    }
    previous.disabled = position === 0;
    next.disabled = position === items.length - 1;
    finish.hidden = stage.content !== 'discussion' || !next.disabled;
    if (focused === previous && previous.disabled) next.focus();
    if (focused === next && next.disabled) (finish.hidden ? previous : finish).focus();
  }

  previous.addEventListener('click', () => { positions[index] -= 1; showItem(); });
  next.addEventListener('click', () => { positions[index] += 1; showItem(); });
  showItem();
}

function renderVideo(panel, lesson, discuss) {
  panel.innerHTML = `
    <section class="vc-watch" aria-label="Watch the video">
      <p class="vc-watch-instruction"></p>
      <iframe title="" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <div class="vc-video-credit">
        <p></p>
        <a class="vc-back" target="_blank" rel="noopener">Open on YouTube</a>
      </div>
      <button type="button" class="vc-button vc-primary">Let's Discuss</button>
    </section>`;

  const { title, source, videoId, watchInstruction } = lesson;
  const id = encodeURIComponent(videoId);
  panel.querySelector('.vc-watch-instruction').textContent = watchInstruction;
  panel.querySelector('.vc-video-credit p').textContent = `${title} — presented by ${source}.`;
  panel.querySelector('a').href = `https://www.youtube.com/watch?v=${id}`;
  const player = panel.querySelector('iframe');
  player.title = `${title}, presented by ${source}`;
  player.src = `https://www.youtube.com/embed/${id}?autoplay=0&controls=1&fs=1`;
  panel.querySelector('button').addEventListener('click', discuss);
}
