/**
 * Composable для открытия внешних ссылок во внешнем браузере
 * Работает как в Electron, так и в обычном браузере
 */
export function useExternalLink() {
  const openExternal = (url: string) => {
    try {
      // Проверяем, запущено ли приложение в Electron через различные способы
      const electron = (window as any).electron;
      const ipcRenderer = (window as any).require?.('electron')?.ipcRenderer;
      
      // Способ 1: Если Electron API доступен напрямую через window.electron
      if (electron?.shell?.openExternal) {
        electron.shell.openExternal(url);
        return;
      }
      
      // Способ 2: Если доступен IPC renderer
      if (ipcRenderer) {
        ipcRenderer.send('open-external', url);
        return;
      }
      
      // Способ 3: Если есть глобальная функция для открытия внешних ссылок
      if (typeof (window as any).openExternal === 'function') {
        (window as any).openExternal(url);
        return;
      }
      
      // Для обычного браузера или если Electron API недоступен
      // Используем комбинацию методов для максимальной совместимости
      
      // Метод 1: Пробуем window.open (работает если вызван в контексте пользовательского действия)
      const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
      
      // Если window.open не сработал (заблокирован popup blocker или вернул null),
      // используем альтернативный метод с созданием элемента <a>
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        // Метод 2: Создаем элемент <a> и программно кликаем по нему
        // Это более надежный способ для открытия ссылок в новом окне/вкладке
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.position = 'fixed';
        link.style.left = '-9999px';
        link.style.top = '-9999px';
        link.style.opacity = '0';
        link.style.pointerEvents = 'none';
        document.body.appendChild(link);
        
        // Программно кликаем по ссылке
        link.click();
        
        // Удаляем элемент после небольшой задержки
        setTimeout(() => {
          if (link.parentNode) {
            document.body.removeChild(link);
          }
        }, 100);
      }
    } catch (error) {
      console.error('Ошибка при открытии внешней ссылки:', error);
      // Fallback: просто открываем в новом окне
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return {
    openExternal
  };
}

