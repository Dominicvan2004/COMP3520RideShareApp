import { createApp } from 'vue';

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './styles/theme.css';
import './styles/page.css';

import App from './App.vue';
import router from './router';

createApp(App).use(router).mount('#app');
