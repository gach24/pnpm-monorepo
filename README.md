# pnpm-monorepo

Plantilla mínima de monorepo con pnpm + TypeScript.

## Estructura

```
.
├── apps/              # Aplicaciones desplegables (web, api, cli, ...)
│   ├── web/           # Ejemplo: frontend con Vite + React
│   ├── api/           # Ejemplo: servidor HTTP con Express
│   └── cli/           # Ejemplo: CLI de Node
├── packages/          # Librerías reutilizables compartidas entre apps
│   └── utils/         # Ejemplo de librería compartida
├── pnpm-workspace.yaml
├── tsconfig.base.json # Opciones de TS compartidas
└── package.json
```

- `apps/*` son puntos de entrada: lo que ejecutas o despliegas.
- `packages/*` son librerías: código reutilizado por apps y otros paquetes.

## Requisitos

- Node.js >= 20
- pnpm >= 10 (`corepack enable` y luego `corepack prepare pnpm@latest --activate`)

## Empezar

```bash
pnpm install
pnpm dev         # ejecuta el script "dev" de cada workspace en paralelo
pnpm build       # construye todo
pnpm typecheck   # comprueba tipos en todo el repo
```

Ejecutar un script en un único paquete:

```bash
pnpm --filter web dev
pnpm --filter @repo/utils build
```

## Añadir una nueva app

1. Crea la carpeta: `apps/<nombre>/`.
2. Añade un `package.json` con un `name` único y los scripts que necesites
   (`dev`, `build`, `start`, `typecheck`, ...).
3. Consume librerías compartidas mediante el protocolo workspace:

   ```json
   "dependencies": {
     "@repo/utils": "workspace:*"
   }
   ```

4. Comparte versiones de dependencias mediante el catálogo definido en
   `pnpm-workspace.yaml`:

   ```json
   "dependencies": {
     "react": "catalog:"
   }
   ```

5. Extiende la configuración de TS compartida:

   ```json
   { "extends": "../../tsconfig.base.json" }
   ```

6. Ejecuta `pnpm install` desde la raíz del repo.

## Añadir un nuevo paquete compartido

Mismo procedimiento bajo `packages/<nombre>/`. Usa la convención de
nombrado `@repo/<nombre>` para identificar fácilmente los paquetes del
workspace. Asegúrate de que el `package.json` exponga `main` / `types` /
`exports` apuntando al output compilado (o a las fuentes para builds TS
en desarrollo).

## Comandos útiles de pnpm

```bash
pnpm add <dep> --filter <pkg>          # añade una dep a un solo workspace
pnpm add <dep> -w                      # añade una dep a la raíz del workspace
pnpm --filter <pkg>... build           # construye <pkg> y sus dependientes
pnpm -r --parallel <script>            # ejecuta <script> en todos en paralelo
pnpm why <dep>                         # explica por qué está instalada una dep
```

## Catálogos

Las versiones comunes de dependencias viven bajo `catalog:` en
`pnpm-workspace.yaml`. Referénciate a ellas desde cualquier `package.json`
con `"<dep>": "catalog:"` para que todos los paquetes se mantengan en la
misma versión sin duplicar el número.

## Cómo funcionan realmente los workspaces de pnpm

### Qué define `pnpm-workspace.yaml`

El fichero hace **dos cosas independientes**:

**a) `packages:` — qué carpetas son workspaces**

```yaml
packages:
  - apps/*
  - packages/*
```

pnpm trata cada subcarpeta con un `package.json` como un miembro del
monorepo. A partir de ahí puedes ejecutar `pnpm --filter <nombre> ...` y
referenciar un workspace desde otro con `workspace:*`.

**b) `catalog:` — versiones compartidas, no instalaciones**

```yaml
catalog:
  react: ^18.3.0
```

El catálogo **no instala nada por sí solo**. Es solo una tabla de
versiones. Cuando un `package.json` escribe `"react": "catalog:"`, pnpm
lo reescribe a `^18.3.0` al resolver. Sirve para que todos los paquetes
usen la misma versión sin repetir el número. Si ningún `package.json`
declara `react`, react **no se instala** aunque aparezca en el catálogo.

### Dónde se instala cada dependencia

pnpm **no** lo mete todo en el `node_modules/` raíz como hacen npm/yarn
clásicos. La distribución es:

```
.
├── node_modules/
│   └── .pnpm/                  ← store local: una copia real por (pkg@versión)
│       ├── react@18.3.0/...
│       ├── express@4.21.0/...
│       └── ...
├── apps/
│   ├── web/
│   │   └── node_modules/       ← solo symlinks a lo que web declaró
│   │       ├── react -> ../../../node_modules/.pnpm/react@18.3.0/node_modules/react
│   │       └── @repo/utils -> ../../../packages/utils
│   ├── api/
│   │   └── node_modules/       ← solo express, @repo/utils, ...
│   └── cli/
│       └── node_modules/
└── packages/
    └── utils/
        └── node_modules/       ← solo lo que utils declaró
```

Puntos clave:

- **Una sola copia física** de cada `(paquete, versión)` vive en
  `node_modules/.pnpm/` en la raíz del repo. Enorme ahorro de disco.
- **Cada workspace tiene su propio `node_modules/`** con symlinks *solo*
  a las dependencias que declaró en su propio `package.json`.
  Consecuencia importante: si `api` no declara `react`, entonces
  `api/node_modules/react` no existe, y `import "react"` desde `api`
  fallará. Es intencional — evita las "phantom dependencies".
- El `node_modules/` raíz contiene **solo lo que declara el `package.json`
  raíz** (aquí: `typescript` como devDep) más el store `.pnpm/`.

### `workspace:*` y `@repo/utils`

Cuando una app declara:

```json
"dependencies": { "@repo/utils": "workspace:*" }
```

pnpm crea `apps/web/node_modules/@repo/utils` como un **symlink directo
a `packages/utils/`**. Sin copia ni paso de publish: editas
`packages/utils/src/...` y la app lo ve al instante (si el paquete
publica output compilado, lanza un build en watch). Al publicar, pnpm
reescribe `workspace:*` por el número de versión real.

### Flujo típico

```bash
pnpm install                   # instala todo el grafo, ejecutable desde cualquier carpeta
pnpm --filter web add zod      # añade zod SOLO a apps/web/package.json
pnpm --filter web dev          # ejecuta el script "dev" de apps/web
pnpm -r build                  # ejecuta "build" en cada workspace
pnpm -r --parallel dev         # todos los "dev" en paralelo
```

`pnpm install` siempre actúa sobre todo el workspace, da igual desde qué
directorio se lance. Hay un único `pnpm-lock.yaml` en la raíz para todo
el monorepo.

### Modelo mental

- `pnpm-workspace.yaml` define **qué carpetas son workspaces** y **qué
  versiones compartidas existen** (catalog).
- El `package.json` de cada workspace define **qué usa realmente ese
  paquete**.
- pnpm descarga cada `(paquete, versión)` una sola vez en `.pnpm/` y
  hace **symlink** dentro del `node_modules/` de cada workspace que lo
  haya declarado.
- Las dependencias no viven en la raíz "por defecto": viven donde se
  declaran.

## Nota sobre el lockfile

Esta plantilla **no incluye `pnpm-lock.yaml`** a propósito: un lockfile
versionado en la plantilla quedaría obsoleto al instante y no aportaría
nada a quien la clone.

Cuando uses la plantilla para arrancar un proyecto real:

1. Ejecuta `pnpm install` desde la raíz.
2. **Commitea el `pnpm-lock.yaml`** que se genera. Tu proyecto sí debe
   versionarlo — garantiza instalaciones reproducibles entre máquinas y
   en CI.
3. En CI usa `pnpm install --frozen-lockfile` para fallar si el lock no
   coincide con los `package.json`.

El `pnpm-lock.yaml` **no** debe añadirse a `.gitignore`.
