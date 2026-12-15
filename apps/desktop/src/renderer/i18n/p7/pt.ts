import type { TextosP7 } from './es';

/** P7 (pt). Misma forma que `es.ts`. */
export const p7Pt: TextosP7 = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'A solução é mostrada depois de {intentos} tentativas. Antes pode pedir uma dica.',
    'herramientas.juego_sin_confirmar':
      'Confirme antes de apagar o progresso: não é possível desfazer.',
  },
  ui: {
    modos: {
      editor: 'Editor livre',
      guiados: 'Desafios guiados',
      repaso: 'Revisão rápida',
    },
    editor: {
      sqlAyuda:
        'O SQL é executado sobre uma base SQLite temporária em memória, nunca sobre as suas bases reais. Se precisar de tabelas, crie-as em «Entrada padrão».',
      goAyuda: 'O Go é compilado antes de ser executado: a primeira vez pode demorar mais.',
      compilacion: 'O programa não compilou. Isto foi o que o compilador disse:',
      instalar: 'Instalar',
      faltaSql: 'O SQL usa o SQLite que vem com o Python. Instale o Python para o usar.',
      faltaBash:
        'O Bash não é instalado a partir do WolfCore Dev: vem com o Git para Windows (git-scm.com). Instale-o e volte a abrir esta ferramenta.',
    },
    intro:
      'Escreva um programa que leia a entrada e escreva a resposta. É executado neste computador com cada teste do desafio e a sua saída é comparada com a esperada.',
    marcador: {
      aria: 'O seu progresso',
      puntos: 'Pontos',
      racha: 'Sequência de dias',
      mejor: 'Melhor: {n}',
      retos: 'Desafios superados',
      de: '{a} de {b}',
      insignias: 'Insígnias',
      faltan: 'Faltam {n} pontos para {rango}',
      rangoMaximo: 'Nível máximo alcançado',
    },
    rangos: ['Aprendiz', 'Praticante', 'Competente', 'Avançado', 'Mestre'],
    sonido: 'Som ao superar um desafio',
    reiniciar: {
      boton: 'Apagar progresso',
      titulo: 'Apagar todo o progresso?',
      texto:
        'São apagados os pontos, as sequências, as insígnias e os desafios superados. Não é possível desfazer.',
      confirmar: 'Apagar progresso',
      cancelar: 'Cancelar',
      hecho: 'Progresso apagado.',
      motivo: 'Ainda não há progresso para apagar.',
    },
    mapa: {
      lenguajes: 'Linguagem',
      aria: 'Desafios de {lenguaje}',
      niveles: {
        n1: 'Básico',
        n2: 'Intermédio',
        n3: 'Avançado',
      },
      estados: {
        superado: 'Superado',
        abierto: 'Disponível',
        bloqueado: 'Bloqueado',
      },
      nodo: 'Desafio {n}: {titulo}. {estado}',
      sinInstalar: 'Não instalado',
    },
    reto: {
      cabecera: 'Desafio {n} · {nivel}',
      puntos: '{n} pontos',
      enIngles: 'Este enunciado ainda não está traduzido para o seu idioma: é mostrado em inglês.',
      ejemplos: 'Exemplos',
      datos: 'Dados de exemplo',
      entrada: 'Entrada',
      esperado: 'Saída esperada',
      obtenido: 'A sua saída',
      sinSalida: '(nada)',
      editorAria: 'Código do desafio',
      comprobar: 'Verificar',
      comprobando: 'A verificar…',
      detener: 'Parar',
      restablecer: 'Repor código',
      pista: 'Pedir dica ({n} de {total})',
      sinPistas: 'Já viu todas as dicas deste desafio.',
      pistaTitulo: 'Dica {n}',
      pistaCoste: 'Cada dica retira 20 % dos pontos do desafio.',
      verSolucion: 'Ver solução',
      solucion: 'Solução',
      solucionMotivo: 'Disponível depois de {n} tentativas.',
      solucionCoste:
        'Se vir a solução antes de o superar, o desafio dará apenas 10 % dos seus pontos.',
      usarSolucion: 'Copiar para o editor',
      vacio: 'Escreva o seu código antes de verificar.',
      instaleMotivo: 'Instale {lenguaje} para verificar este desafio.',
      atajo: 'Ctrl+Enter verifica',
      siguiente: 'Desafio seguinte',
      bloqueado: 'Supere um dos desafios anteriores para abrir este.',
    },
    resultado: {
      resumen: '{a} de {b} testes superados',
      superado: 'Desafio superado',
      ganados: '+{n} pontos',
      yaSuperado: 'Já tinha superado este desafio: não soma pontos de novo.',
      compilacion: 'O programa não compilou',
      detenido: 'Verificação parada. Não conta como tentativa.',
      prueba: 'Teste {n}',
      oculta: 'oculto',
      estados: {
        pasa: 'Correto',
        falla: 'Saída diferente',
        error: 'Terminou com erro',
        plazo: 'Excedeu o tempo',
        detenido: 'Parado',
        sin_ejecutar: 'Não foi executado',
      },
      error: 'Erro',
      ocultaAyuda:
        'Os testes ocultos não mostram os seus dados: reveja os casos-limite do enunciado.',
      nuevaInsignia: 'Nova insígnia: {nombre}',
      subeRango: 'Novo nível: {nombre}',
    },
    insignias: {
      titulo: 'Insígnias',
      obtenida: 'Obtida',
      pendiente: 'Pendente',
      lista: {
        primerReto: {
          nombre: 'Primeiro passo',
          como: 'Supere o seu primeiro desafio.',
        },
        sinPistas: {
          nombre: 'Sem ajuda',
          como: 'Supere 5 desafios sem pedir dicas.',
        },
        alPrimero: {
          nombre: 'À primeira',
          como: 'Supere 3 desafios à primeira tentativa.',
        },
        dificil: {
          nombre: 'Desafio maior',
          como: 'Supere um desafio de nível avançado sem ver a solução.',
        },
        poliglota: {
          nombre: 'Poliglota',
          como: 'Supere desafios em 3 linguagens diferentes.',
        },
        lenguajeCompleto: {
          nombre: 'Mapa completo',
          como: 'Supere todos os desafios de uma linguagem.',
        },
        racha3: {
          nombre: 'Constância',
          como: 'Supere desafios 3 dias seguidos.',
        },
        racha7: {
          nombre: 'Semana completa',
          como: 'Supere desafios 7 dias seguidos.',
        },
        puntos100: {
          nombre: '100 pontos',
          como: 'Chegue aos 100 pontos.',
        },
        puntos300: {
          nombre: '300 pontos',
          como: 'Chegue aos 300 pontos.',
        },
      },
    },
    cargando: 'A carregar os desafios…',
  },
};
