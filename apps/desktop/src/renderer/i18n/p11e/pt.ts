/** Textos de la ronda de diseño del 15 dic (pt); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11ePt: typeof p11eEs = {
  hecho: {
    configurado: 'Configurado',
    listo: 'Pronto',
    guardado: 'Guardado',
    conectado: 'Conectado',
    pendiente: 'Pendente',
    sinConfigurar: 'Sem configurar',
  },
  ayuda: {
    nota: 'Nada é enviado: o Zen-Pas abre com a pergunta escrita para você revisar.',
    ocultado: 'As chaves e o seu nome de usuário foram ocultados.',
    queHacer: 'O que você pode fazer',
  },
  juego: {
    descripcion:
      'Pratique e teste PHP, JavaScript, Python, SQL, Go, Java e Bash com o que está instalado neste computador.',
  },
  errores: {
    'herramientas.juego_archivo':
      'Esse arquivo não pode ser aberto nem guardado aqui (deve ser texto .php, .js, .py, .sql, .go, .java ou .sh de até 256 KiB).',
  },
};
