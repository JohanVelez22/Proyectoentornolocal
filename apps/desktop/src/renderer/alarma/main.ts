import { createApp } from 'vue';
import '../estilos.css';
import Alarma from './Alarma.vue';

// La ventana de la alarma es una página aparte de la app: sin router, sin tienda y sin red.
createApp(Alarma).mount('#app');
