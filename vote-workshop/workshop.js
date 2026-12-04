'use strict';
(function () {
  function compareVotes(accuracy, echoRate) {
    if (![accuracy, echoRate].every(x => Number.isFinite(x) && x >= 0 && x <= 1)) {
      throw new RangeError('Both probabilities must be between zero and one.');
    }
    const independent = accuracy ** 2 * (3 - 2 * accuracy);
    const mixed = echoRate * accuracy + (1 - echoRate) * independent;
    return { one: accuracy, independent, mixed };
  }

  function mount(doc) {
    const get = id => doc.getElementById(id);
    const accuracy = get('accuracy');
    const echo = get('echo');
    const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 2 });
    const points = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
    function render() {
      const { one, independent, mixed } = compareVotes(Number(accuracy.value) / 100, Number(echo.value) / 100);
      const formattedDelta = points.format(Math.abs(mixed - one) * 100);
      get('accuracy-value').textContent = percent.format(one);
      get('echo-value').textContent = percent.format(Number(echo.value) / 100);
      get('score-one').textContent = percent.format(one);
      get('score-independent').textContent = percent.format(independent);
      get('score-mixed').textContent = percent.format(mixed);
      get('contrast').textContent = formattedDelta === '0'
        ? 'Three votes and one helper have the same displayed accuracy.'
        : `At this copy rate, three votes ${mixed > one ? 'gain' : 'lose'} ${formattedDelta} percentage points ${mixed > one ? 'over' : 'against'} one helper.`;
    }
    function preset(id, one, shared) {
      get(id).addEventListener('click', () => {
        accuracy.value = String(one);
        echo.value = String(shared);
        render();
      });
    }
    accuracy.addEventListener('input', render);
    echo.addEventListener('input', render);
    preset('preset-independent', 70, 0);
    preset('preset-echo', 70, 100);
    preset('preset-below', 30, 50);
    render();
  }

  if (typeof module !== 'undefined') module.exports = { compareVotes, mount };
  else mount(document);
})();
