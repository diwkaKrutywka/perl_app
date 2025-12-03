import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router/index.ts'
import i18n from './locales/index'
import Antd from 'ant-design-vue'
import { createPinia } from 'pinia'
import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import 'ant-design-vue/dist/reset.css'
import './assets/global.css'

// Настройка dayjs для русского языка
dayjs.locale('ru')

const app = createApp(App)
const pinia = createPinia()

app.use(router)
app.use(i18n)
app.use(Antd)
app.use(pinia)

// Функция для открытия внешних ссылок
function openExternalLink(url: string) {
  try {
    // Проверяем, запущено ли приложение в Electron
    const electron = (window as any).electron;
    const ipcRenderer = (window as any).require?.('electron')?.ipcRenderer;
    
    if (electron?.shell?.openExternal) {
      electron.shell.openExternal(url);
      return;
    }
    
    if (ipcRenderer) {
      ipcRenderer.send('open-external', url);
      return;
    }
    
    if (typeof (window as any).openExternal === 'function') {
      (window as any).openExternal(url);
      return;
    }
    
    // Для обычного браузера используем window.open или создание элемента <a>
    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
    
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      // Альтернативный метод: создаем элемент <a> и кликаем по нему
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
      link.click();
      setTimeout(() => {
        if (link.parentNode) {
          document.body.removeChild(link);
        }
      }, 100);
    }
  } catch (error) {
    console.error('Ошибка при открытии внешней ссылки:', error);
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

// Глобальный обработчик для открытия внешних ссылок во внешнем браузере
document.addEventListener('DOMContentLoaded', () => {
  // Перехватываем клики по всем ссылкам с target="_blank"
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest('a[target="_blank"]') as HTMLAnchorElement;
    
    if (link && link.href) {
      const url = link.href;
      
      // Проверяем, что это внешняя ссылка (не относительный путь)
      if (url.startsWith('http://') || url.startsWith('https://')) {
        // Предотвращаем стандартное поведение
        event.preventDefault();
        event.stopPropagation();
        
        // Используем функцию для открытия во внешнем браузере
        openExternalLink(url);
      }
    }
  }, true); // Используем capture phase для перехвата события раньше
});

// Монтируем приложение
app.mount('#app')
