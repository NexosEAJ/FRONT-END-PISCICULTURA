import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { OperadorService } from './operador.service';

describe('OperadorService', () => {
  let service: OperadorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OperadorService);
  });

  it('should load the documented operator and select a newly registered operator', async () => {
    expect(await firstValueFrom(service.listar())).toEqual([
      { id: 1, nome: 'Débora', ativo: true },
    ]);
    expect(await firstValueFrom(service.consultarSelecionado())).toBeNull();

    const operator = await firstValueFrom(
      service.cadastrar({ nome: ' Ana ' }),
    );
    expect(operator).toEqual({ id: 2, nome: 'Ana', ativo: true });

    await firstValueFrom(service.selecionar(operator.id));

    expect(await firstValueFrom(service.listar())).toEqual([
      { id: 1, nome: 'Débora', ativo: true },
      operator,
    ]);
    expect(await firstValueFrom(service.consultarSelecionado())).toEqual(
      operator,
    );
  });
});
