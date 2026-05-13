import { createApp } from 'vue';
import pinia from './pinia';
import router from './router';
import './style.css';
import App from './App.vue';

const app = createApp(App);
app.use(pinia);
app.use(router);
app.mount('#app');
