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
  inicio: {
    avisos: 'Avisos do computador ({n})',
    avance: '{n} de {m} passos concluídos',
    todoListo: 'Tudo pronto: {n} de {m} passos',
    iaInvitacion:
      'IA local (opcional): o Zen-Pas pode responder a partir do seu computador, sem internet.',
  },
  servicios: {
    nadaPendiente: 'Nada pendente para ligar',
  },
  errores: {
    'herramientas.juego_archivo':
      'Esse arquivo não pode ser aberto nem guardado aqui (deve ser texto .php, .js, .py, .sql, .go, .java ou .sh de até 256 KiB).',
  },
};
