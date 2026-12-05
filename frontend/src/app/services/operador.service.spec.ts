import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { OperadorService } from './operador.service';

describe('OperadorService', () => {
  let service: OperadorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OperadorService);
  });

  it('should register operators without pre-populating the list and select one', async () => {
    expect(await firstValueFrom(service.listar())).toEqual([]);
    expect(await firstValueFrom(service.consultarSelecionado())).toBeNull();

    const operator = await firstValueFrom(
      service.cadastrar({ nome: ' Ana ' }),
    );
    expect(operator).toEqual({ id: 1, nome: 'Ana', ativo: true });

    await firstValueFrom(service.selecionar(operator.id));

    expect(await firstValueFrom(service.listar())).toEqual([operator]);
    expect(await firstValueFrom(service.consultarSelecionado())).toEqual(
      operator,
    );
  });
});
