import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  throwError,
} from 'rxjs';
import { mockData } from '../mock-data';
import { NovoUsuario, Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class OperadorService {
  private readonly operadoresSubject = new BehaviorSubject<Usuario[]>(
    mockData.operadores.map((operador) => ({ ...operador })),
  );
  private readonly operadorAtivoIdSubject = new BehaviorSubject<number | null>(
    null,
  );
  private proximoId =
    Math.max(0, ...mockData.operadores.map(({ id }) => id)) + 1;

  readonly operadorAtivo$: Observable<Usuario | null> = combineLatest([
    this.operadoresSubject,
    this.operadorAtivoIdSubject,
  ]).pipe(
    map(([operadores, idAtivo]) => {
      const operador = operadores.find(({ id }) => id === idAtivo);
      return operador ? { ...operador } : null;
    }),
    distinctUntilChanged((anterior, atual) => anterior?.id === atual?.id),
  );

  listar(): Observable<Usuario[]> {
    return of(this.operadoresSubject.value.map((operador) => ({ ...operador })));
  }

  cadastrar(novoUsuario: NovoUsuario): Observable<Usuario> {
    const nome = novoUsuario.nome.trim();
    if (!nome) {
      return throwError(() => new Error('O nome do operador é obrigatório.'));
    }

    const nomeNormalizado = nome.toLocaleLowerCase();
    const duplicado = this.operadoresSubject.value.some(
      (operador) => operador.nome.toLocaleLowerCase() === nomeNormalizado,
    );
    if (duplicado) {
      return throwError(() => new Error('Este operador já está cadastrado.'));
    }

    const operador: Usuario = {
      id: this.proximoId++,
      nome,
      ativo: true,
    };
    this.operadoresSubject.next([...this.operadoresSubject.value, operador]);
    return of({ ...operador });
  }

  selecionar(id: number): Observable<Usuario> {
    const operador = this.operadoresSubject.value.find(
      (cadastrado) => cadastrado.id === id && cadastrado.ativo,
    );
    if (!operador) {
      return throwError(
        () => new Error('Operador não encontrado ou inativo.'),
      );
    }

    this.operadorAtivoIdSubject.next(operador.id);
    return of({ ...operador });
  }

  consultarSelecionado(): Observable<Usuario | null> {
    const idAtivo = this.operadorAtivoIdSubject.value;
    const operador = this.operadoresSubject.value.find(
      ({ id }) => id === idAtivo,
    );
    return of(operador ? { ...operador } : null);
  }

  consultarPorNome(nome: string): Observable<Usuario | null> {
    const nomeNormalizado = nome.trim().toLocaleLowerCase();
    const operador = this.operadoresSubject.value.find(
      (cadastrado) =>
        cadastrado.nome.toLocaleLowerCase() === nomeNormalizado,
    );
    return of(operador ? { ...operador } : null);
  }
}
