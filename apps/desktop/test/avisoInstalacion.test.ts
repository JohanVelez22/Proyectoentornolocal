import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  avisarRespaldoInstalacion,
  avisoRespaldoVersion,
  registrarMensajeInstalacion,
} from '../src/renderer/utilidades/avisoInstalacion';

afterEach(() => registrarMensajeInstalacion(null));

describe('avisoRespaldoVersion', () => {
  it('avisa con la versión real cuando difiere de la pedida', () => {
    expect(avisoRespaldoVersion('Mailpit', { version: '1.35.1', pedida: '1.35.2' })).toBe(
      'Se instaló Mailpit 1.35.1: la 1.35.2 todavía no está disponible para descargar',
    );
  });

  it('no avisa cuando se instaló justo la pedida', () => {
    expect(avisoRespaldoVersion('Mailpit', { version: '1.35.2', pedida: '1.35.2' })).toBeNull();
  });
});

describe('avisarRespaldoInstalacion', () => {
  it('muestra el aviso (con el nombre del servicio) y lo devuelve cuando hubo respaldo', () => {
    const warning = vi.fn();
    registrarMensajeInstalacion({ warning } as never);
    const texto = avisarRespaldoInstalacion('mailpit', { version: '1.35.1', pedida: '1.35.2' });
    expect(texto).toBe(
      'Se instaló Mailpit 1.35.1: la 1.35.2 todavía no está disponible para descargar',
    );
    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalledWith(texto);
  });

  it('no muestra nada cuando se instaló la pedida', () => {
    const warning = vi.fn();
    registrarMensajeInstalacion({ warning } as never);
    expect(
      avisarRespaldoInstalacion('mailpit', { version: '1.35.2', pedida: '1.35.2' }),
    ).toBeNull();
    expect(warning).not.toHaveBeenCalled();
  });

  it('no falla ni avisa si el camino no devolvió resultado', () => {
    const warning = vi.fn();
    registrarMensajeInstalacion({ warning } as never);
    expect(avisarRespaldoInstalacion('mailpit', undefined)).toBeNull();
    expect(avisarRespaldoInstalacion('mailpit', null)).toBeNull();
    expect(warning).not.toHaveBeenCalled();
  });

  it('cae al identificador del servicio si el i18n no trae su nombre', () => {
    const warning = vi.fn();
    registrarMensajeInstalacion({ warning } as never);
    const texto = avisarRespaldoInstalacion('servicio-inexistente', {
      version: '1',
      pedida: '2',
    });
    expect(texto).toContain('servicio-inexistente');
  });

  it('sin mensaje registrado devuelve el texto sin fallar', () => {
    registrarMensajeInstalacion(null);
    expect(avisarRespaldoInstalacion('mailpit', { version: '1.35.1', pedida: '1.35.2' })).toBe(
      'Se instaló Mailpit 1.35.1: la 1.35.2 todavía no está disponible para descargar',
    );
  });
});
