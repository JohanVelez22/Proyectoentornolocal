import type { TextosP5 } from './es';

/** P5, perfiles de uso (pt). Misma forma que `es.ts`. */
export const p5Pt: TextosP5 = {
  titulo: 'Perfil de uso',
  descripcion:
    'Escolha quanto quer ter à vista. O perfil só mostra ou oculta módulos do menu e ferramentas: nada é desinstalado e a busca (Ctrl+K) encontra tudo.',
  pregunta: 'Quanto você quer ter à vista?',
  notaAsistente:
    'Você pode mudar quando quiser em Ajustes › Perfil de uso. Nada é desinstalado e Ctrl+K encontra tudo.',
  perfiles: {
    novato: {
      nombre: 'Iniciante',
      texto: 'Estou começando: só o necessário para criar e abrir meus sites.',
    },
    intermedio: {
      nombre: 'Intermediário',
      texto: 'Já faço projetos: soma túneis, depuração, registros e mais ferramentas.',
    },
    experto: {
      nombre: 'Especialista',
      texto: 'Quero tudo: todos os módulos e todas as ferramentas.',
    },
    personalizado: {
      nombre: 'Personalizado',
      texto: 'Você decide o que aparece, caixa por caixa.',
    },
  },
  personalizar: 'Escolher o que aparece',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} módulos e ${herramientas} ferramentas à vista`,
  modulos: 'Módulos do menu',
  herramientas: 'Ferramentas',
  siempreVisible: 'Sempre visível',
  motivoEsencial: 'É essencial para usar o aplicativo: não pode ser ocultado.',
  notaPersonalizar: 'Ao marcar ou desmarcar uma caixa, seu perfil passa a Personalizado.',
  restablecer: 'Restaurar',
  restablecerAyuda: (perfil: string) => `Volta ao perfil ${perfil} e descarta suas alterações.`,
  mostrarOcultar: 'Mostrar ou ocultar ferramentas',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 ferramenta oculta no seu perfil' : `${n} ferramentas ocultas no seu perfil`,
  ocultoEnPerfil: 'Oculto no seu perfil',
  mostrarEnMenu: (nombre: string) => `Mostrar «${nombre}» no menu`,
  mostrarEnHerramientas: (nombre: string) => `Mostrar «${nombre}» em Ferramentas`,
  mostrar: 'Mostrar',
  errorGuardar: 'Não foi possível salvar o perfil',
};
