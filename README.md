# 🎮 BequianBuster – Sistema Full Stack de Videojuegos

Tienda de videojuegos Full Stack compuesta por **tres microservicios Spring Boot** con persistencia en **Oracle Autonomous Database** (OCI), un **frontend Angular** responsivo con Bootstrap y un **arquetipo Maven** propio. Toda la solución se ejecuta en contenedores con **Docker Compose**, usando **Nginx** como servidor del frontend y proxy hacia las APIs.

> Desarrollo Full Stack 3 – Duoc UC.

---

## 📌 Historial de versiones

### v9.0 – Semana 9: Pedidos persistidos en Oracle (Examen Final Transversal)
- **Pedidos registrados en Oracle**: la compra descuenta el stock y guarda el pedido (`BB_PEDIDO`) con su detalle (`BB_PEDIDO_DETALLE`) en **una sola transacción**. Si un producto no existe o no tiene stock, no se guarda nada (todo o nada).
- `POST /videojuego/compra` responde **201** con el pedido creado; el número lo asigna Oracle (antes lo generaba Angular). Los datos de despacho se validan también en el backend.
- Historial de pedidos: `GET /videojuego/pedidos/mios` (**CLIENTE**, solo los propios) y `GET /videojuego/pedidos` (**ADMIN**, todos).
- Frontend: comprobante con el pedido real y pantalla **Pedidos** con indicadores (cliente: "Mis pedidos"; admin: "Pedidos de la tienda").
- **Feedback S8**: el servicio de Oracle se configura con la variable `DB_SERVICE` en los tres microservicios, y la zona horaria de `ms-videojuegos` es `America/Santiago`.
- Pruebas: `PedidoServiceTest` (6 pruebas JUnit), nuevas pruebas de Vitest para los pedidos y la carpeta **EFT – Pedidos** en Postman (15 comprobaciones: 201, 400, 401 y 403).
- Resultado final: **170 pruebas** en Angular y **97,9 % de cobertura** (Overall Code) en SonarQube, con el Quality Gate aprobado.
- Script `Archivos SQL/crear_pedidos.sql`. Imágenes `s9`. Desarrollo en la rama `feature/eft-pedidos`.

### v8.0 – Semana 8: Cierre del desarrollo Full Stack (Sumativa 3)
- **Pruebas unitarias de `ms-gestion`** (JUnit 5 + Mockito + AssertJ): crear, actualizar precio y stock, eliminar e id inexistente (404), y las tres estrategias de orden más un orden inválido (400). Con esto, los tres microservicios tienen pruebas de sus reglas de negocio.
- **Healthchecks** en Docker Compose: `ms-videojuegos` y `ms-gestion` esperan a que `ms-usuarios` esté *healthy*, y el frontend espera a los tres (`depends_on: condition: service_healthy`).
- **Postman con comprobaciones automáticas** (`pm.test`): códigos HTTP, datos devueltos, cambio de precio y stock visible desde la tienda, stock descontado en Oracle tras una compra y transacción "todo o nada" verificada.
- **Feedback de la Semana 7 aplicado:**
  - Pruebas de comportamiento en **detalle**, **formulario de productos** y **recuperar contraseña**: lectura del id desde la URL (`RouterTestingHarness`), botón Editar solo para ADMIN, formulario vacío que no se envía, errores del backend visibles junto al campo y envío simulado con temporizadores falsos (`vi.useFakeTimers`).
  - **Reporte de ejecución de pruebas** en SonarQube (`vitest-sonar-reporter` → `sonar.testExecutionReportPaths`): cantidad de pruebas, resultado y duración, además de la cobertura.
  - Prueba del catálogo independiente del orden de ejecución, y aserciones explícitas según la regla S2699 de SonarQube.
- Resultado final: **161 pruebas** y **97,8 % de cobertura** (Overall Code) en SonarQube.
- Imágenes `s8` construidas desde la versión final del código.
- Evidencias actualizadas en `Evidencias/S8/`.
- Desarrollo en la rama `feature/s8-cierre`.

### v7.0 – Semana 7: Pruebas unitarias del frontend y cobertura con SonarQube
- **142 pruebas unitarias** en Angular con **Vitest** (runner por defecto de Angular 21+, aceptado como equivalente a Karma) y **jsdom**.
- Cobertura con **@vitest/coverage-v8**: informe HTML y `lcov.info`.
- **SonarQube Community Build** local (Docker) y **SonarScanner npm**: el análisis importa el LCOV del frontend.
- Resultado: **91,9 % de cobertura** (Overall Code) en SonarQube, partiendo de una línea base de 48,7 %. Quality Gate *Passed* y calificación **A** en Security, Reliability y Maintainability.
- Corrección de los hallazgos de Reliability: promesas de navegación marcadas con `void` y etiquetas accesibles (WCAG 2 A) en campos de búsqueda.
- Evidencias en `Evidencias/S7/`: capturas y copia del informe de cobertura.
- Desarrollo en la rama `feature/s7-pruebas`.

### v6.0 – Semana 6: Integración del microservicio del arquetipo con el frontend
- `ms-catalogo` se renombró a **`ms-gestion`** (generado con el arquetipo) y pasó a ser el microservicio de **administración de productos**: crear, editar, eliminar, precio y stock.
- `ms-gestion` valida el rol `ADMIN` **consultando a `ms-usuarios`** (`GET /auth/perfil`), igual que `ms-videojuegos`. La lectura es pública.
- `ms-videojuegos` queda como **tienda**: catálogo, búsqueda y compra. Su `POST`, `PUT` y `DELETE` de videojuegos se retiraron: cada microservicio tiene una sola responsabilidad.
- Nueva pantalla **Gestión de productos** (`/admin/productos`) con las 5 operaciones del CRUD contra `ms-gestion`, indicadores de stock y orden con el patrón Strategy del backend.
- El **Facade** decide a qué microservicio va cada operación: las pantallas existentes no cambiaron.
- `ms-gestion` dockerizado, agregado a `compose.yaml` y al proxy Nginx (`/api/gestion/`).
- Imágenes publicadas en **Docker Hub** (`bequian/bequianbuster-*:s6`).
- Feedback de la evaluación anterior: carrito y checkout protegidos con `rolGuard('CLIENTE')`.
- Desarrollo en la rama `feature/s6-gestion`.

### v5.0 – Semana 5: Docker y frontend completo (Sumativa 2)
- **Dockerización**: Dockerfile multi-stage para ambos microservicios y para Angular + Nginx; `compose.yaml` con red propia, wallet montada como volumen de solo lectura y credenciales por variables de entorno.
- **Nginx** sirve la SPA y actúa como proxy (`/api/videojuegos`, `/api/usuarios`): el navegador habla con un solo origen.
- **Bootstrap 5** con grid de 12 columnas: diseño adaptable a móvil, tablet y escritorio; identidad visual propia (logo, paleta, tipografía y carátulas).
- Pantallas nuevas: **registro**, **recuperar contraseña** (simulada), **mi perfil**, **carrito**, **checkout** y **gestión de usuarios**.
- **6 reglas de contraseña**, iguales en backend y frontend, con una lista visual que se marca mientras el usuario escribe.
- `ms-usuarios`: registro público como `CLIENTE` (`POST /auth/registro`), consulta (`GET /auth/cuenta`) y edición del perfil propio (`PUT /auth/perfil`).
- `ms-videojuegos`: compra con pago simulado que **descuenta stock en Oracle** de forma transaccional (`POST /videojuego/compra`).
- Patrón **Factory** en los guards por rol (`rolGuard`) y **directiva validadora** reutilizable para contraseñas.
- **Pruebas unitarias** con JUnit 5 y Mockito para las reglas de negocio de ambos microservicios.
- Desarrollo en ramas `feature/s5-docker` y `feature/s5-frontend`, integradas por *pull request*.

### v4.0 – Semana 4: Arquetipo Maven y reconstrucción del microservicio
- Arquetipo Maven propio **`bb-microservicio-archetype`** (versiones 1.0.0 y 1.1.0), creado a partir del proyecto base `bb-base`.
- El arquetipo incluye la infraestructura estándar: conexión a Oracle con wallet, capas, manejo global de errores y el **patrón Builder** en `ErrorResponse`.
- Propiedades propias del arquetipo: `nombreClase` (clase principal) y `puerto`.
- Nuevo microservicio **`ms-catalogo`** generado desde el arquetipo, con el CRUD de videojuegos reconstruido sobre Oracle.
- **Patrón Strategy** para ordenar el catálogo (`?orden=titulo|precio|fecha`).
- Desarrollo en la rama `feature/arquetipo-maven`.

### v3.0 – Semana 3: Frontend Angular con patrones de diseño
- Nuevo proyecto **`frontend-bequianbuster`** en Angular 22, conectado a los microservicios.
- CRUD completo desde la interfaz: listar, buscar, ver detalle, crear, editar y eliminar videojuegos.
- Login contra `ms-usuarios`, sesión con rol y opciones de administración visibles solo para `ADMIN`.
- Patrones aplicados: **MVC**, **Facade**, **Observer** y **Singleton** (ver sección Frontend).
- Interceptor HTTP que agrega las credenciales y un guard que protege las rutas de administración.
- CORS habilitado en ambos microservicios para el origen `http://localhost:4200`.
- Desarrollo en la rama `feature/frontend-angular`, integrada a `main` mediante *pull request*.

### v2.1 – Semana 2: Validaciones de usuarios
- Validación de **correo** con patrón `usuario@dominio.ext` (el `@Email` estándar aceptaba direcciones sin extensión).
- **Política de contraseñas**: entre 8 y 72 caracteres, con al menos una mayúscula, una minúscula y un número.
- **Username** debe comenzar con una letra.
- Reglas centralizadas en la clase `ValidationRules`, compartidas por los DTOs y la carga inicial.
- El enum `Rol` acepta mayúsculas o minúsculas (`cliente` → `CLIENTE`) y responde un mensaje claro ante un rol inexistente.
- `InitUsers` valida las contraseñas de las variables de entorno con la misma política antes de crear las cuentas.
- El login ignora mayúsculas en el username (se normaliza a minúsculas, igual que al registrar).
- Mensajes de validación personalizados en español.

### v2.0 – Semana 2: Separación en microservicios y seguridad
- El proyecto monolítico se separó en **dos microservicios**: `ms-videojuegos` y `ms-usuarios`.
- Nuevo microservicio **`ms-usuarios`**: CRUD de cuentas, roles `ADMIN` / `CLIENTE` y contraseñas cifradas con **BCrypt**.
- **Spring Security** con autenticación **HTTP Basic** en ambos servicios.
- `ms-videojuegos` valida las credenciales **consultando a `ms-usuarios`** (`GET /auth/perfil`) mediante `RestClient`.
- Autorización por rol: solo `ADMIN` puede crear, editar o eliminar videojuegos; la consulta es pública.
- Se incorporaron **DTOs** (`Request` / `Response`) y validaciones con **Bean Validation**.
- Manejo centralizado de errores con `@RestControllerAdvice` y respuestas JSON uniformes.
- `fechaLanzamiento` migró de `VARCHAR2` a **`DATE`** (`LocalDate` en Java), con formato `dd-MM-yyyy` en la API.
- Tablas renombradas con prefijo `bb_` y scripts SQL agrupados en la carpeta `Archivos SQL`.

### v1.0 – Semana 1: Microservicio CRUD
- Microservicio REST con CRUD de videojuegos usando **Spring Data JPA**.
- Conexión a **Oracle Autonomous Database** mediante wallet (mTLS).
- Credenciales leídas desde variables de entorno.

---

## 🏗️ Arquitectura

```
                          Navegador
                   http://localhost:4200
                             │
   ┌─────────────────────────┴──────────────────────────┐  red Docker: bequianbuster-red
   │  frontend (Nginx :80)                              │
   │  · sirve la aplicación Angular                     │
   │  · /api/videojuegos/  /api/gestion/  /api/usuarios/│
   └───────┬──────────────────┬──────────────────┬──────┘
           ▼                  ▼                  ▼
  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
  │ ms-videojuegos  │ │   ms-gestion    │ │   ms-usuarios   │
  │ :8080 tienda    │ │ :8082 admin de  │ │ :8081 identidad │
  │ catálogo/pedidos│ │ productos       │ │ login y perfil  │
  └───────┬─────────┘ └───────┬─────────┘ └────────┬────────┘
          │  GET /auth/perfil │  GET /auth/perfil  ▲
          └───────────────────┴────────────────────┘
          │                   │                    │
          ▼                   ▼                    ▼
        ┌────────────────────────────────────────────────────┐
        │          Oracle Autonomous Database (OCI)          │
        │  bb_videojuego · bb_usuarios · bb_pedido(+detalle) │
        └────────────────────────────────────────────────────┘
                 (wallet montada en /opt/wallet)
```

| Microservicio | Responsabilidad | Origen |
|---|---|---|
| `ms-usuarios` | Cuentas, login, registro, perfil y roles | Semana 2 |
| `ms-videojuegos` | Tienda: catálogo público, búsqueda, compra y pedidos (registro e historial) | Semana 1–2, pedidos en Semana 9 |
| `ms-gestion` | Administración de productos: alta, edición, precio, stock y baja | **Generado con el arquetipo** (Semana 4) |

`ms-videojuegos` y `ms-gestion` **no consultan** la tabla de usuarios: le piden a `ms-usuarios` que valide las credenciales y les devuelva el rol. Sobre el stock: el administrador lo **define** en `ms-gestion`, y la compra lo **descuenta** en `ms-videojuegos`.

### Decisiones de arquitectura

- **Tabla de productos compartida.** `ms-videojuegos` y `ms-gestion` usan la misma tabla `BB_VIDEOJUEGO`, de modo que un cambio administrativo se refleja de inmediato en la tienda. Las responsabilidades están separadas por operación: `ms-gestion` es el responsable del catálogo (alta, edición, precio, stock y baja) y `ms-videojuegos` solo lee y descuenta stock en una compra. En una arquitectura de microservicios más avanzada, cada servicio tendría su propia base de datos y `ms-videojuegos` solicitaría el descuento de inventario a `ms-gestion` mediante su API o mediante eventos.
- **Autenticación.** HTTP Basic, validado por `ms-usuarios` y consultado por los otros dos servicios, es suficiente para el alcance académico y la ejecución local. Para producción se usaría **HTTPS** y **tokens de duración limitada** (por ejemplo, JWT), para no conservar las credenciales del usuario en el navegador.

- **El pedido guarda una copia del producto.** `BB_PEDIDO_DETALLE` guarda el id, el título y el precio vigentes al comprar, sin clave foránea hacia `BB_VIDEOJUEGO`. Así, si el administrador edita o elimina un videojuego en `ms-gestion`, el historial no cambia y la eliminación no queda bloqueada, como en una boleta real. El usuario del pedido se toma de la autenticación (`auth.getName()`), nunca del body: nadie puede comprar a nombre de otro.

Cada microservicio es dueño de su propia tabla. `ms-videojuegos` **no consulta** la tabla de usuarios: le pide a `ms-usuarios` que valide las credenciales y le devuelva el rol.

### Flujo de autenticación

1. El cliente envía la petición a `ms-videojuegos` o `ms-gestion` con `Authorization: Basic ...`.
2. `RemoteUserProvider` reenvía esas credenciales a `ms-usuarios` → `GET /auth/perfil`.
3. `ms-usuarios` valida contra Oracle (hash BCrypt) y responde `{ "user": "...", "rol": "..." }`.
4. `ms-videojuegos` crea la autenticación con la autoridad `ROLE_<rol>` y Spring Security decide:
   - Credenciales inválidas o ausentes → **401 Unauthorized**
   - Autenticado pero sin el rol requerido (`CLIENTE` para comprar, `ADMIN` para administrar) → **403 Forbidden**

---

## 🛠️ Tecnologías

| Tecnología | Versión |
|---|---|
| Java | 21 |
| Spring Boot | 4.1.2 |
| Spring Data JPA / Hibernate | 7.x |
| Spring Security | HTTP Basic + BCrypt |
| Bean Validation | Jakarta Validation |
| Oracle Autonomous Database | 19c (OCI – Santiago) |
| Driver JDBC | ojdbc17 + oraclepki (wallet) |
| Maven | Apache Maven 3.9.16 (wrapper incluido) |
| Postman | Pruebas de endpoints |
| Angular | 22 |
| TypeScript | 6 |
| Node.js / npm | LTS |
| Bootstrap / Bootstrap Icons | 5.3 / 1.13 |
| Docker Desktop / Docker Compose | 4.99 / v5 |
| Nginx | stable-alpine |
| JUnit 5 / Mockito / AssertJ | Pruebas unitarias |
| Vitest / jsdom / @vitest/coverage-v8 | Pruebas unitarias y cobertura del frontend |
| SonarQube Community Build / @sonar/scan | Análisis estático y cobertura (local, Docker) |

---

## 📁 Estructura del repositorio

```
bequianbuster/
├── compose.yaml                   # Orquestación de los 4 contenedores
├── .env.example                   # Plantilla de variables (el .env real no se sube)
├── arquetipos/
│   ├── bb-base/                       # Proyecto origen del arquetipo
│   └── bb-microservicio-archetype/    # Arquetipo Maven (plantillas)
├── ms-gestion/                    # Generado desde el arquetipo – puerto 8082
├── Evidencias/S7, S8, S9/         # Capturas de pruebas, SonarQube, Postman, Docker y Oracle
├── Postman/
│   ├── Bequian Buster.postman_collection.json
│   └── Entorno BB.postman_environment.json   # Plantilla sin contraseñas
├── frontend-bequianbuster/        # Angular – puerto 4200
│   ├── Dockerfile                 # Node 24 (build) + Nginx (ejecución)
│   ├── nginx.conf                 # SPA + proxy hacia las APIs
│   ├── sonar-project.properties   # Configuración del análisis SonarQube (sin token)
│   ├── public/covers/             # Carátulas de los videojuegos
│   └── src/app
│       ├── components/            # ReglasPassword (reutilizable)
│       ├── guards/                # adminGuard, authGuard, rolGuard (Factory)
│       ├── validators/            # Reglas de contraseña y directiva PasswordSegura
│       ├── models/                # Videojuego, Sesion, ErrorResponse
│       ├── services/              # VideojuegoApi, GestionApi (HTTP), Auth, Carrito
│       ├── facades/               # CatalogoFacade (patrón Facade, enruta a cada microservicio)
│       ├── interceptors/          # authInterceptor
│       └── pages/                 # catalogo, detalle, formulario, login, registro, perfil,
│                                  # carrito, checkout, productos, usuarios
├── Archivos SQL/
│   ├── crear_videojuegos.sql      # Tabla bb_videojuego + 10 registros
│   └── crear_usuarios.sql         # Tabla bb_usuarios
│   └── crear_pedidos.sql          # Tabla bb_pedido y bb_pedido_detalle
├── ms-videojuegos/                # Puerto 8080
│   ├── Dockerfile                 # Maven (build) + JRE 21 (ejecución)
│   └── src/main/java/com/example/ms_videojuegos
│       ├── controller/            # VideojuegoController
│       ├── dto/                   # VideojuegoRequest / VideojuegoResponse
│       ├── error/                 # ErrorHandler, ErrorResponse, ResourceNotFoundException
│       ├── model/                 # Entidad Videojuego
│       ├── repository/            # VideojuegoRepository
│       ├── security/              # SecurityConfig, RemoteUserProvider, RemoteProfile
│       └── service/               # VideojuegoService
└── ms-usuarios/                   # Puerto 8081
    ├── Dockerfile                 # Maven (build) + JRE 21 (ejecución)
    └── src/main/java/com/example/ms_usuarios
        ├── config/                # InitUsers (carga inicial de cuentas)
        ├── controller/            # AuthController, UserController, EstadoController
        ├── dto/                   # UserCreateRequest, UserUpdateRequest, UserResponse,
        │                          # ProfileResponse, ValidationRules
        ├── error/                 # ErrorHandler, ErrorResponse, BussinessException
        ├── model/                 # Entidad User, enum Rol
        ├── repository/            # UserRepository
        ├── security/              # SecurityConfig, UserDetailService
        └── service/               # UserService
```

Arquitectura en capas en cada servicio: **Controller → Service → Repository → Base de datos**.

---

## 🖥️ Frontend Angular (puerto 4200)

### Equivalencia con el caso oficial

La actividad plantea la gestión de *libros*. El caso se adaptó a videojuegos (autorizado por el docente), manteniendo los atributos solicitados:

| Libro (pauta) | Videojuego (API y frontend) |
|---|---|
| ID | `id` |
| Título | `titulo` |
| Autor | `desarrollador` |
| Año de publicación | `fechaLanzamiento` |
| Género | `genero` |

El modelo incluye además `plataforma`, `descripcion`, `precio`, `stock` e `imagen`.

### Pantallas y operaciones

| Pantalla | Ruta | Operación | Acceso |
|---|---|---|---|
| Catálogo y búsqueda | `/catalogo` | `GET /videojuego` y `/videojuego/buscar` | Público |
| Detalle | `/videojuego/:id` | `GET /videojuego/{id}` | Público |
| Inicio de sesión | `/login` | `POST /auth/login` | Público |
| Registro | `/registro` | `POST /auth/registro` + login automático | Público |
| Recuperar contraseña | `/recuperar` | Simulado (sin servicio de correo) | Público |
| Mi perfil | `/perfil` | `GET /auth/cuenta` y `PUT /auth/perfil` | Autenticado |
| Carrito | `/carrito` | Lista en memoria (señales) | `CLIENTE` |
| Checkout | `/checkout` | `POST /videojuego/compra` → comprobante con el N° de pedido de Oracle (pago simulado) | `CLIENTE` |
| Mis pedidos / Pedidos de la tienda | `/pedidos` | `GET /videojuego/pedidos/mios` (cliente) o `GET /videojuego/pedidos` (admin) | Autenticado |
| Gestión de productos | `/admin/productos` | `GET /videojuego?orden=` en **ms-gestion** | `ADMIN` |
| Nuevo / editar videojuego | `/admin/nuevo`, `/admin/editar/:id` | `GET /{id}`, `POST` y `PUT /videojuego` en **ms-gestion** | `ADMIN` |
| Eliminar videojuego | Desde Gestión de productos o el catálogo | `DELETE /videojuego/{id}` en **ms-gestion** | `ADMIN` |
| Gestión de usuarios | `/admin/usuarios` | `GET`, `PUT` y `DELETE /usuarios` | `ADMIN` |

### Roles

| Rol | Funcionalidades |
|---|---|
| Visitante | Catálogo, búsqueda, detalle, registro y recuperar contraseña |
| `CLIENTE` | Lo anterior + carrito, compra simulada, mis pedidos y mi perfil |
| `ADMIN` | Catálogo y detalle (sin carrito ni compra) + gestión de productos (CRUD, orden e indicadores de stock) y gestión de usuarios (indicadores, filtros, cambio de rol y eliminación) y todos los pedidos de la tienda |

### Diseño responsivo (grid de 12 columnas)

| Pantalla | Breakpoint | Catálogo | Navegación |
|---|---|---|---|
| Móvil | < 576 px | 1 columna (`col-12`) | Menú hamburguesa |
| Tablet | ≥ 576 px | 2 columnas (`col-sm-6`) | Menú hamburguesa |
| Laptop | ≥ 992 px | 3 columnas (`col-lg-4`) | Barra completa |
| Escritorio | ≥ 1200 px | 4 columnas (`col-xl-3`) | Barra completa |

La gestión de usuarios muestra una tabla desde 768 px y tarjetas en móvil (`d-none d-md-block` / `d-md-none`).

### Identidad visual

- **Logo** propio en SVG (`public/logo.svg`), también usado como ícono de la pestaña.
- **Paleta** en variables CSS (`--bb-primario` violeta, `--bb-acento` cian, fondo oscuro), definida en `src/styles.css`.
- **Tipografías:** Rajdhani para títulos y marca, Inter para el texto.
- **Carátulas** de los videojuegos en `public/covers/`, con el logo como respaldo si una imagen no carga.

### Validaciones de formularios

Todos los formularios validan con HTML y Angular (`required`, `minlength`, `maxlength`, `pattern`, `min`, `max`), marcan los campos inválidos con Bootstrap (`is-invalid`) y muestran también los errores por campo que devuelve el backend.

**Reglas de contraseña** (registro y cambio de contraseña), las mismas que valida `ms-usuarios`:

1. Entre 8 y 72 caracteres
2. Al menos una letra mayúscula
3. Al menos una letra minúscula
4. Al menos un número
5. Al menos un carácter especial
6. Sin espacios en blanco

### Patrones de diseño aplicados

| Patrón | Dónde | Problema que resuelve |
|---|---|---|
| **MVC** (arquetipo) | `models/` (Modelo), `pages/` (Vista), `facades/` + `services/` (Controlador) | Separa los datos, la presentación y la lógica |
| **Observer** | `Observable` de `HttpClient` y señales (`signal`, `computed`) en fachada, sesión y carrito | Las vistas se actualizan solas cuando cambian los datos (por ejemplo, el contador del carrito en la barra) |
| **Facade** | `facades/catalogo-facade.ts` | Los componentes llaman métodos simples (`cargar`, `cargarGestion`, `guardar`, `eliminar`) sin conocer HTTP, URLs, conversión de fechas ni códigos de error. Además **decide a qué microservicio va cada operación** (lectura → `ms-videojuegos`, administración → `ms-gestion`): al incorporar `ms-gestion`, las pantallas existentes no cambiaron |
| **Singleton** | Servicios con `providedIn: 'root'` (`VideojuegoApi`, `GestionApi`, `Auth`, `Carrito`, `CatalogoFacade`) | Una única instancia compartida de la sesión, el carrito y el acceso a las APIs |
| **Factory** | `guards/rol-guard.ts` → `rolGuard('ADMIN')`, `rolGuard('CLIENTE')` | Crea guards por rol desde una sola función, en vez de duplicar un guard por cada rol |
| **Directiva validadora** | `validators/password-segura.ts` + `components/reglas-password` | Las reglas de contraseña se definen una vez y se reutilizan en registro y perfil |

### Flujo de una operación

Ejemplo, al crear un videojuego:

1. `Formulario` (vista) llama a `facade.guardar(null, form, ...)`.
2. `CatalogoFacade` convierte la fecha de `yyyy-MM-dd` a `dd-MM-yyyy` y llama a `GestionApi.crear()`.
3. `authInterceptor` agrega `Authorization: Basic ...` y `X-Requested-With`.
4. Nginx reenvía `/api/gestion/videojuego` a `ms-gestion`, que valida el rol `ADMIN` con `ms-usuarios`, guarda en Oracle y responde **201**.
5. La fachada recibe la respuesta y la vista vuelve a Gestión de productos.
   Si hay un error, la fachada lo traduce a un mensaje y lo muestra en el formulario.

### Seguridad en el frontend

- `authInterceptor` envía las credenciales solo a las URLs de los microservicios.
- `authGuard` protege las páginas que requieren sesión, y `rolGuard('ADMIN' | 'CLIENTE')` las de cada rol.
- Ocultar botones y proteger rutas mejora la experiencia, pero **la seguridad real está en el backend**: un `CLIENTE` recibe **403** aunque intente llamar a la API directamente.

## 🧬 Arquetipo Maven `bb-microservicio-archetype`

Plantilla para crear nuevos microservicios BequianBuster con la misma estructura y los mismos lineamientos, sin configurarlos a mano cada vez.

### Ciclo de creación

```
bb-base (Spring Initializr + infraestructura)
   │  archetype:create-from-project
   ▼
bb-microservicio-archetype (plantillas)
   │  clean install
   ▼
Repositorio local ~/.m2
   │  archetype:generate
   ▼
ms-catalogo (nuevo microservicio) → se agrega la lógica de negocio
```

### Qué incluye la plantilla

| Elemento | Lineamiento |
|---|---|
| `pom.xml` | Spring Boot 4.1.2, Java 21, Web, JPA, Validation, `ojdbc17` y `oraclepki` |
| `application.properties` | Oracle con wallet; credenciales y alias desde variables de entorno (`DB_USER`, `DB_PASSWORD`, `TNS_ADMIN`, `DB_SERVICE`); `ddl-auto=validate` |
| Capas | `controller`, `service`, `repository`, `model`, `dto`, `error` (documentadas con `package-info.java`) |
| `error/ErrorResponse` | **Patrón Builder**: respuestas de error con formato único |
| `error/GlobalErrorHandler` | Errores 400, 404, 405, 415 y 500 construidos con el Builder |
| `controller/EstadoController` | `GET /estado` para verificar que el servicio está activo |

### Patrón Builder en el arquetipo

`ErrorResponse` se construye paso a paso con métodos encadenados, en vez de un constructor con cinco parámetros:

```java
ErrorResponse.builder()
    .estado(HttpStatus.NOT_FOUND)
    .mensaje("Videojuego no encontrado con id: 99")
    .ruta("/videojuego/99")
    .build();
```

El builder completa valores por defecto (`momento`, `datos`) y valida que no falten `estado` ni `mensaje`. Como está en la plantilla, **todo microservicio generado responde los errores con el mismo formato JSON**.

### Propiedades del arquetipo

| Propiedad | Uso | Valor por defecto |
|---|---|---|
| `nombreClase` | Nombre de la clase principal: `Catalogo` → `CatalogoApplication` | `Microservicio` |
| `puerto` | `server.port` del proyecto generado | `8090` |

### Versiones

| Versión | Cambios |
|---|---|
| 1.0.0 | Primera versión: infraestructura Oracle, capas, Builder y `/estado` |
| 1.1.0 | Manejo de errores 405 (método no permitido) y 415 (tipo de contenido no soportado), que antes respondían 500 |

### Instalar y usar

```powershell
# Instalar en el repositorio local de Maven
cd arquetipos\bb-microservicio-archetype
..\bb-base\mvnw.cmd clean install

# Generar un microservicio nuevo (desde la raíz del repositorio)
.\arquetipos\bb-base\mvnw.cmd org.apache.maven.plugins:maven-archetype-plugin:3.4.1:generate -B `
  "-DarchetypeGroupId=cl.bequianbuster" `
  "-DarchetypeArtifactId=bb-microservicio-archetype" `
  "-DarchetypeVersion=1.1.0" `
  "-DgroupId=cl.bequianbuster" `
  "-DartifactId=ms-nuevo" `
  "-Dpackage=cl.bequianbuster.nuevo" `
  "-DnombreClase=Nuevo" `
  "-Dpuerto=8083" `
  "-DarchetypeCatalog=local"
```

> Si `create-from-project` falla con *"The specified user settings file does not exist"*, crear un archivo vacío `<settings></settings>` en `%USERPROFILE%\.m2\settings.xml`.

## 📦 ms-gestion (puerto 8082)

Microservicio de **administración de productos**, **generado con `bb-microservicio-archetype`** (ver el commit *"Generar microservicio ms-catalogo desde arquetipo"*; en la Semana 6 se renombró de `ms-catalogo` a `ms-gestion` con `git mv`, conservando el historial). Usa la tabla `BB_VIDEOJUEGO` y valida el rol `ADMIN` consultando a `ms-usuarios`.

### Endpoints

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| GET | `/videojuego` | Público | 200 |
| GET | `/videojuego?orden=titulo\|precio\|fecha` | Público | 200 / 400 si el orden no existe |
| GET | `/videojuego/{id}` | Público | 200 / 404 |
| POST | `/videojuego` | `ADMIN` | 201 / 400 / 401 / 403 |
| PUT | `/videojuego/{id}` | `ADMIN` | 200 / 400 / 401 / 403 / 404 |
| DELETE | `/videojuego/{id}` | `ADMIN` | 204 / 401 / 403 / 404 |
| GET | `/estado` | Público | 200 (heredado del arquetipo) |

### Patrón Strategy: orden del catálogo

| Clase | Rol |
|---|---|
| `orden/EstrategiaOrden` | Interfaz común: `clave()` y `comparador()` |
| `OrdenPorTitulo`, `OrdenPorPrecio`, `OrdenPorFecha` | Estrategias concretas (`@Component`) |
| `orden/SelectorOrden` | Recibe todas las estrategias por inyección y elige según `?orden=` |

**Problema que resuelve:** evita un `if/else` o `switch` en el servicio que crecería con cada criterio nuevo. Para agregar un orden basta con crear una clase que implemente `EstrategiaOrden`; el servicio y el controlador no cambian.

### Patrones en el microservicio

| Patrón | Origen | Dónde |
|---|---|---|
| Builder | Heredado del arquetipo | `error/ErrorResponse`, usado en `GlobalErrorHandler` |
| Strategy | Propio de ms-gestion | Paquete `orden` |
| Singleton | Spring | Beans `@Service`, `@Component` y `@RestController` (una instancia por contexto) |

## 🎮 ms-videojuegos (puerto 8080)

### Entidad `Videojuego` – tabla `BB_VIDEOJUEGO`

| Atributo | Tipo Java | Columna Oracle | Restricciones |
|---|---|---|---|
| id | Long | NUMBER (IDENTITY) | PK, autogenerado |
| titulo | String | VARCHAR2(100) | Obligatorio |
| desarrollador | String | VARCHAR2(100) | Obligatorio |
| fechaLanzamiento | LocalDate | DATE | Obligatorio, formato `dd-MM-yyyy` |
| plataforma | String | VARCHAR2(50) | Obligatorio, valores permitidos* |
| genero | String | VARCHAR2(50) | Obligatorio |
| descripcion | String | VARCHAR2(500) | Obligatorio en la API |
| precio | BigDecimal | NUMBER(12,2) | Obligatorio, > 0 |
| stock | Integer | NUMBER(10) | Obligatorio, >= 0 |
| imagen | String | VARCHAR2(255) | Opcional |

\* Plataformas permitidas: `PC`, `PS4`, `PS5`, `Xbox One`, `Xbox Series X|S`, `Nintendo Switch`.

### Pedidos – tablas `BB_PEDIDO` y `BB_PEDIDO_DETALLE`

| Tabla | Columnas principales |
|---|---|
| `BB_PEDIDO` | id (IDENTITY), usuario, fecha, total, nombre_despacho, direccion, comuna, telefono |
| `BB_PEDIDO_DETALLE` | id, pedido_id (FK, `ON DELETE CASCADE`), videojuego_id, titulo, cantidad, precio_unitario |

Ejemplo de compra (`POST /videojuego/compra`):

```json
{
  "items": [{ "id": 1, "cantidad": 1 }],
  "despacho": { "nombre": "Cliente Prueba", "direccion": "Calle Falsa 123", "comuna": "Santiago", "telefono": "+56912345678" }
}
```

Respuesta **201**: el pedido con `id`, `fecha` (`dd-MM-yyyy HH:mm`), `usuario`, `total`, los datos de despacho y `detalles` (título, cantidad, precio unitario y subtotal).

### Endpoints

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| GET | `/videojuego` | Público | 200 |
| GET | `/videojuego/{id}` | Público | 200 / 404 |
| GET | `/videojuego/buscar?titulo=&plataforma=&genero=` | Público | 200 |
| POST | `/videojuego/compra` | `CLIENTE` | 201 / 400 / 401 / 403 / 404 / 409 |
| GET | `/videojuego/pedidos/mios` | `CLIENTE` | 200 / 401 / 403 |
| GET | `/videojuego/pedidos` | `ADMIN` | 200 / 401 / 403 |

> Desde la Semana 6, el alta, la edición y la baja de videojuegos están en `ms-gestion`. Un `POST`, `PUT` o `DELETE` sobre `/videojuego` en este servicio responde **401** sin credenciales o **403** con credenciales.

### Ejemplo de body (POST / PUT en ms-gestion)

```json
{
  "titulo": "The Witcher 2: Assassins of Kings Enhanced Edition",
  "desarrollador": "CD Projekt Red",
  "fechaLanzamiento": "17-04-2012",
  "plataforma": "PC",
  "genero": "Action RPG",
  "descripcion": "Geralt de Rivia es acusado falsamente del asesinato del rey de Temeria.",
  "precio": 9990,
  "stock": 35,
  "imagen": "img/videojuegos/the_witcher_2_EE.jpg"
}
```

---

## 👤 ms-usuarios (puerto 8081)

### Entidad `User` – tabla `BB_USUARIOS`

| Atributo | Tipo Java | Columna Oracle | Restricciones |
|---|---|---|---|
| id | Long | NUMBER(19) (IDENTITY) | PK, autogenerado |
| username | String | VARCHAR2(50) | Obligatorio, único, se guarda en minúsculas |
| email | String | VARCHAR2(120) | Obligatorio, único, se guarda en minúsculas |
| passHash | String | VARCHAR2(100) | Hash BCrypt (nunca se devuelve en el JSON) |
| rol | Rol (enum) | VARCHAR2(20) | `ADMIN` o `CLIENTE` |

### Reglas de validación

Las expresiones regulares están centralizadas en `dto/ValidationRules.java` y se reutilizan en los DTOs y en `InitUsers`.

| Campo | Regla | Ejemplo válido | Ejemplo inválido |
|---|---|---|---|
| username | 3 a 50 caracteres, comienza con letra; admite letras, números, `.`, `-`, `_` | `cliente3` | `1usuario`, `ab` |
| email | Formato `usuario@dominio.ext`, máximo 120 caracteres | `cliente3@duoc.cl` | `cliente3@duoc` |
| password | 8 a 72 caracteres, con mayúscula, minúscula, número y carácter especial, sin espacios | `Clave#2026` | `Clave2026`, `clave #26` |
| rol | `ADMIN` o `CLIENTE` (sin distinguir mayúsculas) | `cliente` | `VENDEDOR` |

> El máximo de 72 caracteres en la contraseña se debe a que **BCrypt solo procesa los primeros 72 bytes**.
> En `PUT /usuarios/{id}` la contraseña es opcional: si se omite, se conserva la actual.

Si un dato no cumple las reglas, la API responde **400 Bad Request** con el detalle de cada campo en `campos`:

```json
{
  "timestamp": "2026-10-30T21:30:00Z",
  "status": 400,
  "mensaje": "Solicitud invalida",
  "ruta": "/usuarios",
  "campos": {
    "email": "El correo debe tener un formato válido (ej: usuario@dominio.cl)",
    "password": "La contraseña debe incluir al menos una mayúscula, una minúscula y un número"
  }
}
```

### Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/estado` | Público | Verifica que el servicio esté activo |
| GET | `/auth/perfil` | Autenticado | Devuelve usuario y rol (usado por `ms-videojuegos`) |
| POST | `/auth/login` | Autenticado | Comprueba credenciales |
| GET | `/usuarios` | `ADMIN` | Lista las cuentas |
| GET | `/usuarios/{id}` | `ADMIN` | Obtiene una cuenta |
| POST | `/usuarios` | `ADMIN` | Crea una cuenta (201 / 400 / 409 si ya existe) |
| PUT | `/usuarios/{id}` | `ADMIN` | Actualiza email, contraseña o rol |
| DELETE | `/usuarios/{id}` | `ADMIN` | Elimina una cuenta (204) |
| POST | `/auth/registro` | Público | Registro propio, siempre como `CLIENTE` (201 / 400 / 409) |
| GET | `/auth/cuenta` | Autenticado | Datos de la cuenta propia |
| PUT | `/auth/perfil` | Autenticado | Cambia el correo y, confirmando la contraseña actual, la contraseña |

**Reglas de negocio:** no se permite duplicar username o email, ni quitar o eliminar al último `ADMIN` (responde **409 Conflict**).

### Ejemplo de body (POST `/usuarios`)

```json
{
  "username": "cliente3",
  "email": "cliente3@duocplay.test",
  "password": "{{nuevaPassword}}",
  "rol": "CLIENTE"
}
```

> `{{nuevaPassword}}` es una variable de entorno de Postman, para no dejar contraseñas escritas en la colección.

### Carga inicial de cuentas

Si la tabla está vacía, `InitUsers` crea tres cuentas de demostración (`admin`, `cliente1`, `cliente2`). Toma las contraseñas desde variables de entorno y verifica que cumplan la **misma política** de los DTOs (8 a 72 caracteres, mayúscula, minúscula y número). Si alguna no la cumple, no crea ninguna cuenta y lo informa en el log, sin escribir nunca las contraseñas.

---

## 🐳 Ejecución con Docker

`compose.yaml` levanta 4 contenedores en la red `bequianbuster-red`:

| Contenedor | Imagen (Docker Hub) | Puerto local |
|---|---|---|
| `bb-ms-usuarios` | `bequian/bequianbuster-ms-usuarios:s9` | 8081 |
| `bb-ms-videojuegos` | `bequian/bequianbuster-ms-videojuegos:s9` | 8080 |
| `bb-ms-gestion` | `bequian/bequianbuster-ms-gestion:s9` | 8082 |
| `bb-frontend` | `bequian/bequianbuster-frontend:s9` | 4200 |

- **Dockerfiles multi-stage**: se compila con Maven o Node y se ejecuta en una imagen liviana (JRE 21 o Nginx), con un usuario sin privilegios.
- La **wallet** se monta como volumen de **solo lectura** en `/opt/wallet`: nunca queda dentro de la imagen.
- Las **credenciales** llegan por variables de entorno; el `.env` real no se sube (solo `.env.example`).
- Dentro de la red, los servicios se encuentran por su nombre (`http://ms-usuarios:8081`).
- Los puertos se publican solo en `127.0.0.1`.

### Healthchecks y orden de inicio

| Servicio | Comprobación | Espera a |
|---|---|---|
| `ms-usuarios` | `GET /estado` | — |
| `ms-videojuegos` | `GET /videojuego` (comprueba también la conexión con Oracle) | `ms-usuarios` *healthy* |
| `ms-gestion` | `GET /estado` | `ms-usuarios` *healthy* |
| `frontend` | `GET /` (Nginx) | los tres microservicios *healthy* |

`depends_on` por sí solo define el orden de **creación** de los contenedores. Con `condition: service_healthy`, cada servicio espera a que su dependencia **responda de verdad**. El estado se revisa con `docker compose ps`.

Como las imágenes no contienen la wallet ni credenciales, se publicaron en Docker Hub sin exponer secretos.

### Opción 1: usar las imágenes publicadas en Docker Hub

```powershell
copy .env.example .env      # completar WALLET_DIR (DB_USER y DB_PASSWORD como variables de entorno)
docker compose pull
docker compose up -d
```

### Opción 2: construir desde el código fuente

```powershell
docker compose up -d --build
```

### Publicar una versión nueva

```powershell
docker login
docker compose build
docker compose push
```

Abrir `http://localhost:4200`. Para detener: `docker compose down`.

## ☁️ Configuración

### 1. Wallet de Oracle
- Descomprimir la wallet en una ruta **sin espacios** y **fuera del repositorio** (ej: `C:/wallets/Wallet_MiBD`).
- Ambos microservicios usan la misma wallet y el alias `_tp` del `tnsnames.ora`.

### 2. Variables de entorno

```powershell
# Base de datos (ambos servicios)
setx TNS_ADMIN "C:/wallets/Wallet_MiBD"
setx DB_USER "MI_USUARIO"
setx DB_PASSWORD "MI_CLAVE"

# Carga inicial de cuentas (ms-usuarios) – deben cumplir la política de contraseñas
$seg = Read-Host "Clave de demostración CLIENTE1 (8+ caracteres)" -AsSecureString
$env:BB_ADMIN_PASS = [System.Net.NetworkCredential]::new('', $seg).Password
Remove-Variable seg

$seg = Read-Host "Clave de demostración CLIENTE1 (8+ caracteres)" -AsSecureString
$env:BB_CLIENTE1_PASS = [System.Net.NetworkCredential]::new('', $seg).Password
Remove-Variable seg

$seg = Read-Host "Clave de demostración CLIENTE2 (8+ caracteres)" -AsSecureString
$env:BB_CLIENTE2_PASS = [System.Net.NetworkCredential]::new('', $seg).Password
Remove-Variable seg

# Opcionales (ms-videojuegos y ms-gestion) – tienen valor por defecto
BB_USERS_URL "http://localhost:8081"
BB_CORS_ORIGIN "http://localhost:4200"
```

---

## ▶️ Ejecución

**Opción recomendada:** Docker Compose (ver la sección 🐳 Ejecución con Docker).

**Desarrollo local**, sin contenedores. Levantar primero `ms-usuarios`, porque `ms-videojuegos` depende de él para autenticar:

```powershell
cd ms-usuarios
.\mvnw.cmd spring-boot:run
```

```powershell
cd ms-videojuegos
.\mvnw.cmd spring-boot:run
```

Luego el frontend (usa `environment.development.ts`, con las URLs de `localhost`):

```powershell
cd frontend-bequianbuster
npm install      # solo la primera vez
ng serve
```

> Durante el desarrollo del frontend se pueden mantener los microservicios en Docker y detener solo el contenedor del frontend (`docker compose stop frontend`), porque `ng serve` y Nginx usan el mismo puerto 4200.

Abrir `http://localhost:4200`.

Microservicio de administración, generado desde el arquetipo (requiere `ms-usuarios` en ejecución para las operaciones `ADMIN`):

```powershell
cd ms-gestion
.\mvnw.cmd spring-boot:run
```

---

## ✅ Pruebas unitarias

Pruebas de las reglas de negocio con **JUnit 5**, **Mockito** y **AssertJ**. El repositorio se reemplaza por un mock, así que no requieren Oracle.

| Microservicio | Clase | Qué comprueba |
|---|---|---|
| `ms-videojuegos` | `VideojuegoServiceTest` (5) | Búsqueda de ID inexistente, normalización de filtros, compra descuenta stock, stock insuficiente y compra "todo o nada" |
| `ms-usuarios` | `UserServiceTest` (8) | Registro fuerza `CLIENTE` y guarda hash BCrypt, duplicados (409), cambio de contraseña con la actual incorrecta (400) y correcta, correo de otra cuenta (409), protección del último `ADMIN` |
| `ms-gestion` | `VideojuegoServiceTest` (9) | Listar con y sin orden (delegación en Strategy), orden inválido (400), id inexistente (404), crear limpiando datos e imagen vacía como `null`, actualizar precio y stock conservando el id, eliminar existente e inexistente |
| `ms-gestion` | `SelectorOrdenTest` (6) | Orden por título (sin distinguir mayúsculas), precio y fecha; clave con mayúsculas y espacios; la lista original no se modifica; orden inexistente con los valores permitidos |

```powershell
cd ms-videojuegos
.\mvnw.cmd test "-Dtest=VideojuegoServiceTest"

cd ..\ms-usuarios
.\mvnw.cmd test "-Dtest=UserServiceTest"

cd ..\ms-gestion
.\mvnw.cmd test "-Dtest=VideojuegoServiceTest,SelectorOrdenTest"
```

## 🔬 Pruebas del frontend y cobertura (Semana 7)

### Herramientas

| Herramienta | Rol |
|---|---|
| **Vitest** (builder `@angular/build:unit-test`) | Ejecuta las pruebas (`*.spec.ts`) |
| **jsdom** | DOM simulado para probar componentes sin navegador |
| **TestBed** | Entorno de Angular: inyección de dependencias y componentes |
| **HttpTestingController** | Simula las respuestas de los microservicios (200, 201, 204, 400, 401, 403, 404, 409, 500) sin llamarlos |
| **@vitest/coverage-v8** | Mide la cobertura y genera `html` y `lcov.info` |
| **vitest-sonar-reporter** | Genera `coverage/sonar-report.xml` (formato genérico de SonarQube) con el resultado y la duración de cada prueba |
| **SonarScanner npm** | Envía el análisis, la cobertura (LCOV) y el reporte de ejecución a SonarQube |
| **SonarQube** (local, Docker) | Visualiza cobertura, issues y Quality Gate |

### Resultados

| Métrica | Línea base (S7) | Semana 7 | Final (S8) |
|---|---|---|---|
| Pruebas | 22 (10 fallando) | 142 exitosas | **161 exitosas** |
| Statements (Vitest) | 51,3 % | 90,6 % | 96,8 % |
| Branches (Vitest) | 53,5 % | 95,2 % | 99,1 % |
| Functions (Vitest) | 31,4 % | 86,9 % | 93,7 % |
| Lines (Vitest) | 46,5 % | 89,4 % | 96,8 % |
| **Coverage – SonarQube (Overall Code)** | 48,7 % | 91,9 % | **97,8 %** |

No se excluyó ninguna página, servicio ni componente para subir el porcentaje: solo los `*.spec.ts` y las declaraciones `*.d.ts`.

### Qué se prueba

| Área | Archivos | Casos principales |
|---|---|---|
| Guards | `rol-guard`, `auth-guard`, `admin-guard` | Sin sesión → login; rol correcto → acceso; otro rol → catálogo (patrón Factory) |
| Validadores | `password-rules`, `password-segura` | Las 6 reglas de contraseña, una por caso; límites de 8 y 72 caracteres; patrones de username y correo |
| Interceptor | `auth-interceptor` | Agrega credenciales solo a las APIs propias; no reemplaza el `Authorization` del login; 401 cierra la sesión y 403 no |
| Servicios | `auth`, `carrito`, `videojuego-api`, `gestion-api`, `usuario-api` | HTTP Basic con UTF-8, sesión en `sessionStorage`, límites de stock, compra con éxito y con 409, CRUD de ms-gestion |
| Facade | `catalogo-facade` | Lectura → `VideojuegoApi` y administración → `GestionApi`; traducción de errores HTTP; conversión de fechas; POST o PUT según el id |
| Pantallas | `login`, `registro`, `perfil`, `recuperar`, `catalogo`, `detalle`, `formulario`, `checkout`, `usuarios` y `App` | Validación de formularios (campos en rojo y envío bloqueado), éxito y errores del backend visibles en el DOM, filtros del catálogo, detalle leído desde la URL, permisos por rol, comprobante de compra, indicadores |

Las pruebas siguen la estructura **Arrange – Act – Assert** y usan **dobles de prueba** (`vi.fn`, `useValue`, `vi.spyOn`) en vez de los microservicios reales. Por eso no necesitan Docker, Oracle ni backend en ejecución. La integración real se comprueba aparte, con Postman y la aplicación en Docker.

### Ejecutar las pruebas y la cobertura

```powershell
cd frontend-bequianbuster
npm ci                    # solo la primera vez
npm run test:ci           # ejecuta las pruebas una vez
npm run test:coverage     # pruebas + informe en coverage/frontend-bequianbuster/
```

El informe HTML queda en `coverage/frontend-bequianbuster/index.html`.

### Análisis con SonarQube (local)

1. Levantar SonarQube (Docker) y abrir `http://localhost:9000`.
2. Crear el proyecto local `bequianbuster-frontend` y generar un token de análisis.
3. Ejecutar desde `frontend-bequianbuster`:

```powershell
npm run test:coverage

$seguro = Read-Host "Token de SonarQube" -AsSecureString
$env:SONAR_TOKEN = [System.Net.NetworkCredential]::new("", $seguro).Password
Remove-Variable seguro

npx sonar-scanner-npm

Remove-Item Env:SONAR_TOKEN
```

SonarQube recibe dos reportes generados por `npm run test:coverage`:

| Reporte | Archivo | Propiedad en `sonar-project.properties` |
|---|---|---|
| Cobertura | `coverage/frontend-bequianbuster/lcov.info` | `sonar.javascript.lcov.reportPaths` |
| Ejecución de pruebas | `coverage/sonar-report.xml` | `sonar.testExecutionReportPaths` |

La cantidad de pruebas, las fallas y la duración se ven en **Measures → Coverage** (*Unit Tests*).

> El token **nunca** se guarda en `sonar-project.properties` ni en el repositorio: se entrega por la variable de entorno `SONAR_TOKEN` y se elimina al terminar.

## 🧪 Pruebas en Postman

Colección: `Postman/Bequian Buster.postman_collection.json`
Environment (plantilla sin valores): `Postman/Entorno BB.postman_environment.json`

Las credenciales se cargan como variables del environment (`{{adminUser}}`, `{{adminPass}}`, etc.), completadas solo en *Current value*; la colección no contiene contraseñas.

Las carpetas **ms-videojuegos (Semana 5)** y **ms-gestion (Semana 6)** incluyen **comprobaciones automáticas** (`pm.test`) del código HTTP y de los datos devueltos. Se ejecutan con *Run folder* en el orden de la carpeta, porque algunas peticiones guardan valores (`idVideojuego`, `stockAntes`, `precioEsperado`…) que las siguientes verifican.

### Solo lectura (público)

| Caso | Petición | Esperado |
|---|---|---|
| Catálogo completo | `GET :8080/videojuego` | 200 |
| Videojuego por ID | `GET :8080/videojuego/10` | 200 |
| Búsqueda por título | `GET :8080/videojuego/buscar?titulo=witcher` | 200 |
| Búsqueda por plataforma | `GET :8080/videojuego/buscar?plataforma=PC` | 200 |
| Producto inexistente | `GET :8080/videojuego/99` | 404 |
| Estado de ms-usuarios | `GET :8081/estado` | 200 |

### Autenticación y privilegios

| Caso | Petición | Credenciales | Esperado |
|---|---|---|---|
| Perfil de administrador | `GET :8081/auth/perfil` | admin | 200 – rol `ADMIN` |
| Perfil de cliente | `GET :8081/auth/perfil` | cliente1 | 200 – rol `CLIENTE` |
| Perfil sin identificar | `GET :8081/auth/perfil` | Ninguna | 401 |
| Cliente no administra usuarios | `GET :8081/usuarios` | cliente1 | 403 |
| Admin lista usuarios | `GET :8081/usuarios` | admin | 200 |
| Cliente no crea videojuegos | `POST :8080/videojuego` | cliente1 | 403 |
| Sin autenticación no crea videojuegos | `POST :8080/videojuego` | Ninguna | 401 |

### CRUD de videojuegos (`admin`)

| Caso | Petición | Esperado |
|---|---|---|
| Datos inválidos | `POST :8080/videojuego` con título vacío | 400 – errores por campo |
| Crear videojuego temporal | `POST :8080/videojuego` | 201 – guarda `idVideojuego` |
| Consultar el creado | `GET :8080/videojuego/{{idVideojuego}}` | 200 |
| Actualizar | `PUT :8080/videojuego/{{idVideojuego}}` | 200 |
| Eliminar | `DELETE :8080/videojuego/{{idVideojuego}}` | 204 |
| Consultar el eliminado | `GET :8080/videojuego/{{idVideojuego}}` | 404 |


### Registro y perfil propio (Semana 5)

| Caso | Petición | Credenciales | Esperado |
|---|---|---|---|
| Registro público | `POST :8081/auth/registro` | Ninguna | 201 – rol `CLIENTE` |
| Registro enviando `"rol":"ADMIN"` | `POST :8081/auth/registro` | Ninguna | 201 – se guarda como `CLIENTE` |
| Contraseña sin carácter especial | `POST :8081/auth/registro` | Ninguna | 400 – política de contraseñas |
| Registro duplicado | `POST :8081/auth/registro` | Ninguna | 409 |
| Obtener la cuenta propia | `GET :8081/auth/cuenta` | jugador | 200 |
| Modificar el correo | `PUT :8081/auth/perfil` | jugador | 200 |
| Cambiar contraseña con la actual incorrecta | `PUT :8081/auth/perfil` | jugador | 400 – sin cerrar la sesión |
| Cambiar contraseña con la actual correcta | `PUT :8081/auth/perfil` | jugador | 200 |
| Cliente no crea videojuegos | `POST :8080/videojuego` | cliente1 | 403 |

### Compra con descuento de stock (Semana 5)

| Stock antes de comprar | `GET :8080/videojuego/1` | Ninguna | 200 – guarda `stockAntes` |
| Compra exitosa | `POST :8080/videojuego/compra` – 1 unidad del juego 1 | cliente1 | 200 – stock = `stockAntes` − 1 |
| Stock después de comprar | `GET :8080/videojuego/1` | Ninguna | Oracle guardó el nuevo stock |
| Caso | Petición | Credenciales | Esperado |
|---|---|---|---|
| Admin no compra | `POST :8080/videojuego/compra` | admin | 403 |
| Cantidad mayor al stock | `POST :8080/videojuego/compra` – 1 producto con cantidad 999 | cliente1 | 409 – stock insuficiente |
| Compra "todo o nada" | `POST :8080/videojuego/compra` – 2 productos, el segundo sin stock | cliente1 | 409 – el primero tampoco se descuenta |
| Stock sin cambios tras compra rechazada | `GET :8080/videojuego/1` | Ninguna | El juego 1 no se descontó (todo o nada) |
| Compra sin productos | `POST :8080/videojuego/compra` con `"items": []` | cliente1 | 400 |

### ms-gestion – administración de productos (Semana 6)

| Caso | Petición | Credenciales | Esperado |
|---|---|---|---|
| Catálogo | `GET :8082/videojuego` | Ninguna | 200 |
| Ordenado por precio | `GET :8082/videojuego?orden=precio` | Ninguna | 200 |
| Ordenado por fecha | `GET :8082/videojuego?orden=fecha` | Ninguna | 200 |
| Orden no permitido | `GET :8082/videojuego?orden=color` | Ninguna | 400 – lista los órdenes válidos |
| Buscar por ID | `GET :8082/videojuego/1` | Ninguna | 200 |
| ID inexistente | `GET :8082/videojuego/999` | Ninguna | 404 |
| Crear sin autenticación | `POST :8082/videojuego` | Ninguna | 401 |
| Crear como cliente | `POST :8082/videojuego` | cliente1 | 403 |
| Crear como administrador | `POST :8082/videojuego` | admin | 201 – el script guarda `idVideojuego` |
| Datos inválidos | `POST :8082/videojuego` con título vacío | admin | 400 – errores por campo |
| Editar sin autenticación | `PUT :8082/videojuego/{{idVideojuego}}` | Ninguna | 401 |
| Editar | `PUT :8082/videojuego/{{idVideojuego}}` | admin | 200 |
| La tienda ve el cambio | `GET :8080/videojuego/{{idVideojuego}}` | Ninguna | ms-videojuegos devuelve el precio y stock editados en ms-gestion |
| Plataforma no permitida | `PUT :8082/videojuego/{{idVideojuego}}` con `"PS10"` | admin | 400 |
| Eliminar | `DELETE :8082/videojuego/{{idVideojuego}}` | admin | 204 |
| Consultar el eliminado | `GET :8082/videojuego/{{idVideojuego}}` | Ninguna | 404 |

> Contra los contenedores Docker, las URLs son las mismas (`localhost:8080`, `8081` y `8082`), porque `compose.yaml` publica esos puertos.

---

## 🗄️ Base de datos

El archivo `crear_videojuegos.sql` contiene:
- La creación de la tabla `bb_videojuego` con sus restricciones (`CHECK` de plataforma, precio y stock).
- 10 registros de ejemplo.
- Una consulta de verificación.

El archivo `crear_usuarios.sql` contiene:
- La creación de la tabla `bb_usuarios` con sus restricciones (`UNIQUE` de username y email, `CHECK` de rol).

---

## 👤 Autor

**Angelo Benvenuto**
Ingeniería en Desarrollo de Software – Duoc UC