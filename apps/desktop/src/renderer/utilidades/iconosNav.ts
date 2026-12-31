import {
  Albums,
  Bug,
  Chatbubbles,
  CodeSlash,
  Construct,
  Cube,
  DocumentText,
  Globe,
  HelpCircleOutline,
  Home,
  Mail,
  Medkit,
  ShieldCheckmark,
  PaperPlaneOutline,
  Server,
  Settings,
  Sparkles,
  SwapHorizontal,
  Toggle,
} from '@vicons/ionicons5';
import type { Component } from 'vue';
import type { SeccionNav } from '../rutas';

/**
 * Icono de cada pantalla: el mismo que muestra el menú lateral (`Marco.vue`). La paleta Ctrl+K lo
 * usa para que una fila «Servicios» se parezca a la entrada del menú. Una prueba comprueba que
 * ambos coinciden.
 */
export const ICONOS_NAV: Record<SeccionNav, Component> = {
  inicio: Home,
  proyectos: Albums,
  agentes: Chatbubbles,
  servicios: Toggle,
  php: CodeSlash,
  basesDeDatos: Server,
  correo: Mail,
  ia: Sparkles,
  tuneles: SwapHorizontal,
  dominios: Globe,
  telegram: PaperPlaneOutline,
  contenedores: Cube,
  herramientas: Construct,
  depuracion: Bug,
  doctor: Medkit,
  confianza: ShieldCheckmark,
  registros: DocumentText,
  ajustes: Settings,
  ayuda: HelpCircleOutline,
};
