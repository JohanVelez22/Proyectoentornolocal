<script setup lang="ts">
import {
  ArchiveOutline,
  CodeSlashOutline,
  DocumentLockOutline,
  DocumentOutline,
  DocumentTextOutline,
  Folder,
  FolderOpen,
  ImageOutline,
  LogoCss3,
  LogoDocker,
  LogoHtml5,
  LogoJavascript,
  LogoMarkdown,
  LogoPython,
  LogoReact,
  LogoVue,
  ServerOutline,
  SettingsOutline,
  TerminalOutline,
} from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { computed, type Component } from 'vue';
import { tipoDeArchivo, type TipoArchivo } from '../../utilidades/editorArbol';

/** Icono de un archivo (o carpeta) del editor, con el color de su tipo. Solo decorativo. */
const props = defineProps<{ nombre: string; carpeta?: boolean; abierta?: boolean }>();

const ICONOS: Record<TipoArchivo, Component> = {
  js: LogoJavascript,
  ts: CodeSlashOutline,
  vue: LogoVue,
  react: LogoReact,
  python: LogoPython,
  php: CodeSlashOutline,
  html: LogoHtml5,
  css: LogoCss3,
  json: SettingsOutline,
  markdown: LogoMarkdown,
  imagen: ImageOutline,
  shell: TerminalOutline,
  config: SettingsOutline,
  datos: ServerOutline,
  docker: LogoDocker,
  bloqueado: DocumentLockOutline,
  comprimido: ArchiveOutline,
  texto: DocumentTextOutline,
  otro: DocumentOutline,
};

const tipo = computed(() => (props.carpeta ? 'carpeta' : tipoDeArchivo(props.nombre)));
const icono = computed(() =>
  props.carpeta ? (props.abierta ? FolderOpen : Folder) : ICONOS[tipo.value as TipoArchivo],
);
</script>

<template>
  <NIcon class="icono-archivo" :class="`tipo-${tipo}`" :component="icono" aria-hidden="true" />
</template>

<style scoped>
.icono-archivo {
  flex: none;
  font-size: 16px;
}
/* Colores de cada tipo: medios, legibles sobre fondo claro y oscuro. */
.tipo-carpeta {
  color: #d9a441;
}
.tipo-js {
  color: #d4a72c;
}
.tipo-ts {
  color: #3b82c4;
}
.tipo-vue {
  color: #3fae7f;
}
.tipo-react {
  color: #2fa4c7;
}
.tipo-python {
  color: #4b7fbf;
}
.tipo-php {
  color: #8a7fd0;
}
.tipo-html {
  color: #e2643a;
}
.tipo-css {
  color: #4f86e0;
}
.tipo-json,
.tipo-config {
  color: #b08d3a;
}
.tipo-markdown,
.tipo-texto,
.tipo-otro {
  color: var(--wc-texto-secundario);
}
.tipo-imagen {
  color: #b065c9;
}
.tipo-shell {
  color: #4fa36b;
}
.tipo-datos {
  color: #d06a8c;
}
.tipo-docker {
  color: #2d8fd6;
}
.tipo-bloqueado {
  color: var(--wc-etiqueta-aviso);
}
.tipo-comprimido {
  color: #9a7b5a;
}
</style>
