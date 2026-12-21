import { createApp } from 'vue';
import '../estilos.css';
import Flotante from './Flotante.vue';

// La ventanita del portapapeles es una página aparte: sin router, sin tienda y sin red.
createApp(Flotante).mount('#app');
