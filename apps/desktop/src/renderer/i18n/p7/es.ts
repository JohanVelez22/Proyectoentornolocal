/**
 * Textos de P7 (ronda del 11 de diciembre; es, forma de referencia): el Área de juego con más
 * lenguajes y los retos guiados con progreso, pistas e insignias. De «usted». Cada idioma tiene su
 * archivo hermano con la misma forma; el diccionario incorpora `ui` en `p7` y `codigos` en los
 * errores. Los enunciados de los retos no están aquí: viajan en el catálogo, en español e inglés.
 */
export const p7Es = {
  codigos: {
    'herramientas.juego_solucion_bloqueada':
      'La solución se muestra después de {intentos} intentos. Antes puede pedir una pista.',
    'herramientas.juego_sin_confirmar':
      'Confirme antes de borrar el progreso: no se puede deshacer.',
  },
  ui: {
    modos: { editor: 'Editor libre', guiados: 'Retos guiados', repaso: 'Repaso rápido' },
    editor: {
      sqlAyuda:
        'SQL se ejecuta sobre una base SQLite temporal en memoria, nunca sobre sus bases reales. Si necesita tablas, créelas en «Entrada estándar».',
      goAyuda: 'Go se compila antes de ejecutarse: la primera vez puede tardar más.',
      compilacion: 'El programa no compiló. Esto dijo el compilador:',
      instalar: 'Instalar',
      faltaSql: 'SQL usa el SQLite que trae Python. Instale Python para usarlo.',
      faltaBash:
        'Bash no se instala desde WolfCore Dev: viene con Git para Windows (git-scm.com). Instálelo y vuelva a abrir esta herramienta.',
    },
    intro:
      'Escriba un programa que lea la entrada y escriba la respuesta. Se ejecuta en este equipo con cada prueba del reto y se compara su salida con la esperada.',
    marcador: {
      aria: 'Su progreso',
      puntos: 'Puntos',
      racha: 'Racha de días',
      mejor: 'Mejor: {n}',
      retos: 'Retos superados',
      de: '{a} de {b}',
      insignias: 'Insignias',
      faltan: 'Faltan {n} puntos para {rango}',
      rangoMaximo: 'Rango máximo alcanzado',
    },
    rangos: ['Aprendiz', 'Practicante', 'Competente', 'Avanzado', 'Maestro'],
    sonido: 'Sonido al superar un reto',
    reiniciar: {
      boton: 'Borrar progreso',
      titulo: '¿Borrar todo el progreso?',
      texto:
        'Se borran los puntos, las rachas, las insignias y los retos superados. No se puede deshacer.',
      confirmar: 'Borrar progreso',
      cancelar: 'Cancelar',
      hecho: 'Progreso borrado.',
      motivo: 'Todavía no hay progreso que borrar.',
    },
    mapa: {
      lenguajes: 'Lenguaje',
      aria: 'Retos de {lenguaje}',
      niveles: { n1: 'Básico', n2: 'Intermedio', n3: 'Avanzado' },
      estados: { superado: 'Superado', abierto: 'Disponible', bloqueado: 'Bloqueado' },
      nodo: 'Reto {n}: {titulo}. {estado}',
      sinInstalar: 'Sin instalar',
    },
    reto: {
      cabecera: 'Reto {n} · {nivel}',
      puntos: '{n} puntos',
      enIngles: 'Este enunciado aún no está traducido a su idioma: se muestra en inglés.',
      ejemplos: 'Ejemplos',
      datos: 'Datos de ejemplo',
      entrada: 'Entrada',
      esperado: 'Salida esperada',
      obtenido: 'Su salida',
      sinSalida: '(nada)',
      editorAria: 'Código del reto',
      comprobar: 'Comprobar',
      comprobando: 'Comprobando…',
      detener: 'Detener',
      restablecer: 'Restablecer código',
      pista: 'Pedir pista ({n} de {total})',
      sinPistas: 'Ya vio todas las pistas de este reto.',
      pistaTitulo: 'Pista {n}',
      pistaCoste: 'Cada pista resta un 20 % de los puntos del reto.',
      verSolucion: 'Ver solución',
      solucion: 'Solución',
      solucionMotivo: 'Disponible después de {n} intentos.',
      solucionCoste:
        'Si ve la solución antes de superarlo, el reto dará solo el 10 % de sus puntos.',
      usarSolucion: 'Copiar al editor',
      vacio: 'Escriba su código antes de comprobar.',
      instaleMotivo: 'Instale {lenguaje} para comprobar este reto.',
      atajo: 'Ctrl+Intro comprueba',
      siguiente: 'Siguiente reto',
      bloqueado: 'Supere uno de los retos anteriores para abrir este.',
    },
    resultado: {
      resumen: '{a} de {b} pruebas superadas',
      superado: 'Reto superado',
      ganados: '+{n} puntos',
      yaSuperado: 'Ya había superado este reto: no suma puntos de nuevo.',
      compilacion: 'El programa no compiló',
      detenido: 'Comprobación detenida. No cuenta como intento.',
      prueba: 'Prueba {n}',
      oculta: 'oculta',
      estados: {
        pasa: 'Correcta',
        falla: 'Salida distinta',
        error: 'Terminó con error',
        plazo: 'Se pasó del tiempo',
        detenido: 'Detenida',
        sin_ejecutar: 'No se ejecutó',
      },
      error: 'Error',
      ocultaAyuda:
        'Las pruebas ocultas no muestran sus datos: revise los casos límite del enunciado.',
      nuevaInsignia: 'Insignia nueva: {nombre}',
      subeRango: 'Nuevo rango: {nombre}',
    },
    insignias: {
      titulo: 'Insignias',
      obtenida: 'Obtenida',
      pendiente: 'Pendiente',
      lista: {
        primerReto: { nombre: 'Primer paso', como: 'Supere su primer reto.' },
        sinPistas: { nombre: 'Sin ayuda', como: 'Supere 5 retos sin pedir pistas.' },
        alPrimero: { nombre: 'A la primera', como: 'Supere 3 retos al primer intento.' },
        dificil: {
          nombre: 'Reto mayor',
          como: 'Supere un reto de nivel avanzado sin ver la solución.',
        },
        poliglota: { nombre: 'Políglota', como: 'Supere retos en 3 lenguajes distintos.' },
        lenguajeCompleto: {
          nombre: 'Mapa completo',
          como: 'Supere todos los retos de un lenguaje.',
        },
        racha3: { nombre: 'Constancia', como: 'Supere retos 3 días seguidos.' },
        racha7: { nombre: 'Semana completa', como: 'Supere retos 7 días seguidos.' },
        puntos100: { nombre: '100 puntos', como: 'Llegue a 100 puntos.' },
        puntos300: { nombre: '300 puntos', como: 'Llegue a 300 puntos.' },
      },
    },
    cargando: 'Cargando los retos…',
  },
};

export type TextosP7 = typeof p7Es;
