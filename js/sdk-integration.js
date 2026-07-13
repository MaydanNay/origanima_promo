document.addEventListener('DOMContentLoaded', () => {
  const params = document.querySelectorAll('.param-hover');
  const widget = document.getElementById('sdk-widget-preview');
  const widgetBtn = document.getElementById('sdk-widget-btn');

  if (!params.length || !widget || !widgetBtn) return;

  params.forEach(param => {
    param.addEventListener('mouseenter', () => {
      const type = param.dataset.param;

      if (type === 'theme') {
        widget.classList.add('interact-theme');
      } else if (type === 'color') {
        widgetBtn.classList.add('interact-color');
      } else if (type === 'position') {
        widget.classList.add('interact-position');
      }
    });

    param.addEventListener('mouseleave', () => {
      const type = param.dataset.param;
      
      if (type === 'theme') {
        widget.classList.remove('interact-theme');
      } else if (type === 'color') {
        widgetBtn.classList.remove('interact-color');
      } else if (type === 'position') {
        widget.classList.remove('interact-position');
      }
    });
  });
});
