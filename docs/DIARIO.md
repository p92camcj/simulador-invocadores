# Diario del proyecto

Lo leen y lo escriben Dukas (el orquestador de Julio), sus sesiones de Claude Code y cualquier hilo de Claude
que trabaje en este repositorio. **Al empezar, lee las últimas entradas. Al terminar, añade una al final** con:
fecha, qué se hizo, decisiones tomadas y qué queda pendiente. Lo más reciente va abajo.

## 2026-12-24 01:36 · Excluir assets/modelos3d/ del repositorio con .gitignore

- Hecho por: Dukas (tarea t0616b2ec5841)

> He creado `.gitignore` con `assets/modelos3d/` y lo he guardado en el commit `782b20f`, sin push. No he subido nada de esa carpeta ni he tocado `js/`, así que la versión no cambia.
>
> **Comprobaciones**
> - **La regla funciona:** con un fichero de prueba dentro de `assets/modelos3d/` en el worktree, `git status --short --untracked-files=all --ignored` devolvió solo `!! assets/modelos3d/_prueba_gitignore.txt`. El `!!` significa que git lo ignora.
> - **Nunca se había subido:** `git ls-files assets/modelos3d` y `git log --all -- assets/modelos3d` no devuelven nada.
> - **La carpeta sigue en disco:** en tu copia principal están los 20 ficheros de `assets/modelos3d/cronomante/`. No he escrito ni borrado nada allí.
>
> **Pendiente**
> - **Tu copia principal:** no he podido ejecutar `git status` allí porque pedía una aprobación. La regla se aplicará cuando esta rama se fusione y actualices esa copia; entonces `git status` ya no debería mostrar la carpeta.
> - **Fichero de prueba sin borrar:** el borrado también pedía aprobación, así que queda `assets/modelos3d/_prueba_gitignore.txt` en el worktree de esta tarea (`invocadores-t0616b2ec5841`). Git lo ignora, no está en el commit y puedes borrarlo sin problema.
>
> No he tomado decisiones que necesiten tu confirmación.

<details><summary>Archivos</summary>

```
.gitignore | 2 ++
 1 file changed, 2 insertions(+)
```
</details>
