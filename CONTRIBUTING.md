# Cómo trabajamos en este repo

## Ramas

```
master   ← versión presentable (entregas / evaluación). Solo recibe merges desde develop.
  └─ develop   ← integración: aquí se junta todo lo que ya funciona.
       └─ feature/<nombre>   ← una rama por tarea. Sale de develop y vuelve a develop.
```

Nombres de rama, en minúsculas y con guiones:

| Prefijo | Para qué | Ejemplo |
|---|---|---|
| `feature/` | Funcionalidad nueva | `feature/panel-pedidos` |
| `fix/` | Corregir un error | `fix/login-token-expirado` |
| `docs/` | Solo documentación | `docs/readme-instalacion` |

## Flujo de una tarea

```bash
git checkout develop
git pull origin develop                  # 1. Parte siempre desde develop actualizado
git checkout -b feature/panel-pedidos    # 2. Crea tu rama
# ... trabaja y haz commits pequeños ...
git push -u origin feature/panel-pedidos # 3. Sube la rama
# 4. En GitHub abre un Pull Request: feature/panel-pedidos → develop
# 5. Tu compañero lo revisa y aprueba; se hace merge y se borra la rama
```

**Para entregar:** PR de `develop` → `master` y una etiqueta con el hito (`git tag hito-2 && git push --tags`).

Si `develop` avanzó mientras trabajabas, actualiza tu rama antes del PR:

```bash
git checkout develop && git pull
git checkout feature/panel-pedidos && git merge develop
```

## Mensajes de commit (Conventional Commits)

Formato: `tipo(área): descripción corta en presente`

```
feat(back): agrega endpoint de cancelar pedido
fix(front): corrige total del carrito con cantidades repetidas
docs: actualiza instrucciones de instalación
style(front): ajusta colores del header
refactor(back): separa validaciones de pedidos
chore: actualiza dependencias
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`. Áreas: `front`, `back`, `db`.

## Reglas básicas

- Nadie hace push directo a `master` ni a `develop`: todo entra por Pull Request.
- Cada PR lo revisa la otra persona del equipo antes del merge.
- Nunca subas el archivo `.env`; si agregas una variable nueva, agrégala también a `.env.example`.
- Cambios en la base de datos → `back/db/init.sql`. Cambios en endpoints → `docs/contrato-api.md`.
