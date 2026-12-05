import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TarefaAvulsa } from '../models/tarefa-avulsa.model';
import { OperadorService } from './operador.service';
import { TarefaService } from './tarefa.service';

describe('TarefaService', () => {
  let operadorService: OperadorService;
  let service: TarefaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    operadorService = TestBed.inject(OperadorService);
    service = TestBed.inject(TarefaService);
  });

  it('should create, edit, complete, undo, and delete an in-memory task', async () => {
    const operator = await firstValueFrom(
      operadorService.cadastrar({ nome: 'Ana' }),
    );
    await firstValueFrom(operadorService.selecionar(operator.id));

    const created = await firstValueFrom(
      service.criar({
        titulo: 'Verificar filtro',
        descricao: 'Aquário principal',
        dataPrevista: '2026-12-07',
      }),
    );
    expect(created).toMatchObject({
      id: 3,
      criadoPor: 'Ana',
      concluida: false,
    });
    expect(await firstValueFrom(service.listar())).toEqual([created]);

    const edited = await firstValueFrom(
      service.editar(created.id, { titulo: 'Conferir filtro' }),
    );
    expect(edited.titulo).toBe('Conferir filtro');
    expect(await firstValueFrom(service.listar())).toEqual([edited]);

    const completed = await firstValueFrom(
      service.marcarComoConcluida(created.id),
    );
    expect(completed).toMatchObject({
      concluida: true,
      concluidaPor: 'Ana',
    });
    expect(completed.horarioConclusao).toBeTruthy();

    const pending = await firstValueFrom(
      service.desfazerConclusao(created.id),
    );
    expect(pending.concluida).toBe(false);
    expect(pending.concluidaPor).toBeUndefined();
    expect(pending.horarioConclusao).toBeUndefined();

    await firstValueFrom(service.excluir(created.id));
    expect(await firstValueFrom(service.listar())).toEqual([]);
  });

  it('should load the initial tasks for their documented operator', async () => {
    const operator = (await firstValueFrom(operadorService.listar()))[0];
    await firstValueFrom(operadorService.selecionar(operator.id));

    expect(await firstValueFrom(service.listar())).toEqual([
      {
        id: 1,
        titulo: 'Verificar o filtro do aquário',
        descricao: 'Conferir o funcionamento e o fluxo de água.',
        dataPrevista: '2026-12-07',
        criadoPor: 'Débora',
        responsavel: 'Débora',
        concluida: false,
      },
      {
        id: 2,
        titulo: "Conferir o nível das caixas-d'água",
        descricao: 'Verificar o nível da água e as condições das caixas.',
        dataPrevista: '2026-12-10',
        criadoPor: 'Débora',
        responsavel: 'Débora',
        concluida: false,
      },
    ]);
  });

  it('should expose only owned or assigned tasks and update the list when operators change', async () => {
    const owner = await firstValueFrom(
      operadorService.cadastrar({ nome: 'Ana' }),
    );
    const assignee = await firstValueFrom(
      operadorService.cadastrar({ nome: 'Bruno' }),
    );
    const unrelated = await firstValueFrom(
      operadorService.cadastrar({ nome: 'Caio' }),
    );
    await firstValueFrom(operadorService.selecionar(owner.id));

    const assignedTask = await firstValueFrom(
      service.criar({
        titulo: 'Limpar aquário',
        dataPrevista: '2026-12-07',
        responsavel: assignee.nome,
      }),
    );
    const ownerTask = await firstValueFrom(
      service.criar({
        titulo: 'Revisar rotina',
        dataPrevista: '2026-12-08',
      }),
    );

    const emissions: TarefaAvulsa[][] = [];
    const subscription = service.listar().subscribe((tarefas) => {
      emissions.push(tarefas);
    });

    expect(emissions[emissions.length - 1].map(({ id }) => id)).toEqual([
      assignedTask.id,
      ownerTask.id,
    ]);

    await firstValueFrom(operadorService.selecionar(assignee.id));
    expect(emissions[emissions.length - 1].map(({ id }) => id)).toEqual([
      assignedTask.id,
    ]);
    await expect(
      firstValueFrom(service.editar(assignedTask.id, { titulo: 'Alteração' })),
    ).rejects.toThrow();

    const completed = await firstValueFrom(
      service.marcarComoConcluida(assignedTask.id),
    );
    expect(completed.concluidaPor).toBe(assignee.nome);

    await firstValueFrom(operadorService.selecionar(unrelated.id));
    expect(emissions[emissions.length - 1]).toEqual([]);

    await firstValueFrom(operadorService.selecionar(owner.id));
    expect(emissions[emissions.length - 1].map(({ id }) => id)).toEqual([
      assignedTask.id,
      ownerTask.id,
    ]);
    expect(emissions[emissions.length - 1][0].concluidaPor).toBe(
      assignee.nome,
    );
    subscription.unsubscribe();
  });

  it('should require an active operator before creating a task', async () => {
    await expect(
      firstValueFrom(
        service.criar({
          titulo: 'Limpar tanque',
          dataPrevista: '2026-12-07',
        }),
      ),
    ).rejects.toThrow('Selecione um operador');
  });
});
