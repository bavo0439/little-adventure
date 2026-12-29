// Call after the deferred game scripts are declared, before DOMContentLoaded.
window.GameLoading = {
  mount(prepare) {
    const screen = document.getElementById('loading');
    const meter = screen.querySelector('progress');
    const retry = screen.querySelector('button');
    retry.onclick = () => location.reload();
    const stage = document.querySelector('[data-game-stage]');
    const controls = stage.querySelector('[data-game-ready]');
    const ready = controls.querySelector('[data-game-start]');
    const scripts = document.querySelectorAll('script[defer][src]');
    let failed = false;
    function fail(error) {
      if (failed) return;
      failed = true;
      clearTimeout(timeout);
      screen.querySelector('[role=status]').textContent = 'โหลดเกมไม่สำเร็จ กรุณาลองอีกครั้ง';
      retry.hidden = false;
      console.error(error);
    }
    const timeout = setTimeout(() => fail(new Error('Game load timeout')), UiConfig.gameLoadTimeoutMs);
    meter.max = scripts.length + 1;
    for (const script of scripts) {
      script.addEventListener('load', () => { if (!failed) meter.value++; }, { once:true });
      script.addEventListener('error', fail, { once:true });
    }
    document.addEventListener('DOMContentLoaded', async () => {
      if (failed) return;
      try {
        const styles = document.querySelectorAll('link[rel=stylesheet]');
        if (meter.value !== scripts.length || [...styles].some(link => !link.sheet)) {
          throw new Error('Incomplete game resources');
        }
        const start = await prepare();
        if (failed) return;
        if (typeof start !== 'function') throw new Error('Missing game start callback');
        clearTimeout(timeout);
        ready.addEventListener('click', () => {
          controls.remove();
          start();
        }, { once:true });
        meter.value = meter.max;
        screen.remove();
      } catch (error) {
        fail(error);
      }
    }, { once:true });
  }
};
