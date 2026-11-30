import { createApp } from 'vue';
import Grabadora from './Grabadora.vue';

// Las ventanas de la grabadora son una página aparte de la app: sin router, sin tienda y sin red.
createApp(Grabadora).mount('#app');
