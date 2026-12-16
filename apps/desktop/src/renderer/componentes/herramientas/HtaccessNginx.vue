<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput } from 'naive-ui';
import { computed, ref } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import { convertirHtaccess } from '../../utilidades/htaccess';

/**
 * .htaccess → Nginx (P8): traduce las reglas corrientes y señala, con su línea y el motivo, las
 * que no. Solo texto: no abre ni cambia ningún archivo.
 */
const t = textos.p8.htaccess;
const copiar = useCopiar();

const EJEMPLO = `Options -Indexes
DirectoryIndex index.php

<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{HTTPS} off
    RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>

<FilesMatch "^\\.env">
    Require all denied
</FilesMatch>

ErrorDocument 404 /404.html
php_value memory_limit 256M`;

const entrada = ref('');
const resultado = computed(() => convertirHtaccess(entrada.value));
const bien = computed(() => (resultado.value.ok ? resultado.value : null));
</script>

<template>
  <div class="herr htaccess">
    <p class="herr-tenue intro">{{ t.intro }}</p>
    <div>
      <label class="herr-etiqueta" for="htaccess-entrada">{{ t.entrada }}</label>
      <NInput
        v-model:value="entrada"
        type="textarea"
        class="herr-mono"
        :placeholder="t.marcador"
        :autosize="{ minRows: 8, maxRows: 16 }"
        :input-props="{ id: 'htaccess-entrada', spellcheck: false, autocomplete: 'off' }"
        data-testid="htaccess-entrada"
      />
    </div>
    <p v-if="entrada === ''" class="intro">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="htaccess-probar"
        @click="entrada = EJEMPLO"
      >
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p
      v-if="!resultado.ok && resultado.motivo === 'largo'"
      class="herr-error"
      role="alert"
      data-testid="htaccess-error"
    >
      {{ t.largo }}
    </p>

    <template v-if="bien">
      <p class="intro resumen" role="status" data-testid="htaccess-resumen">
        {{ t.resumen(bien.convertidas, bien.sinConvertir.length) }}
      </p>
      <div v-if="bien.nginx !== ''">
        <label class="herr-etiqueta" for="htaccess-salida">{{ t.salida }}</label>
        <NInput
          :value="bien.nginx"
          type="textarea"
          class="herr-mono"
          readonly
          :autosize="{ minRows: 6, maxRows: 22 }"
          :input-props="{ id: 'htaccess-salida', spellcheck: false }"
          data-testid="htaccess-salida"
        />
        <p class="herr-tenue donde">{{ t.donde }}</p>
      </div>
      <div v-if="bien.nginx !== ''" class="herr-fila">
        <NButton type="primary" data-testid="htaccess-copiar" @click="copiar(bien.nginx)">
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ textos.acciones.copiar }}
        </NButton>
      </div>

      <NAlert
        v-if="bien.sinConvertir.length > 0"
        type="warning"
        :title="t.pendientes"
        data-testid="htaccess-pendientes"
      >
        <ul class="lista">
          <li v-for="(s, i) in bien.sinConvertir" :key="i">
            <span>{{ t.linea(s.linea) }}</span> <code>{{ s.texto }}</code>
            <span class="motivo">{{ t.motivos[s.motivo] }}</span>
          </li>
        </ul>
      </NAlert>
      <NAlert
        v-if="bien.notas.length > 0"
        type="info"
        :title="t.revise"
        data-testid="htaccess-notas"
      >
        <ul class="lista">
          <li v-for="n in bien.notas" :key="n">{{ t.notas[n] }}</li>
        </ul>
      </NAlert>
    </template>
  </div>
</template>

<style scoped>
.intro {
  margin: 0;
}
.resumen {
  font-weight: 600;
}
.donde {
  margin: var(--wc-esp-1) 0 0;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding-left: var(--wc-esp-4);
}
.lista code {
  overflow-wrap: anywhere;
}
.motivo {
  display: block;
}
</style>
