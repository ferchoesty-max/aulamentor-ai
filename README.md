# AulaMentor AI

Plataforma educativa con algoritmo adaptativo de recomendacion orientado a evidencias para la materia de Lenguajes Modernos de Programacion (Universidad de Guanajuato, Campus Irapuato-Salamanca).

---

## 1. Problema y Justificacion

En los cursos universitarios, las evaluaciones diagnosticas tradicionales entregan un numero global que rara vez le explica al estudiante que temas puntuales domina y en cuales presenta lagunas de conocimiento. Tampoco le asignan de inmediato lecturas o ejercicios especificos calibrados segun el tipo y dificultad de los errores cometidos.

AulaMentor AI resuelve esta situacion mediante una arquitectura desacoplada donde el servidor califica los intentos, mide el dominio conceptual por unidad tematica con una formula ponderada transparente (sin depender de cajas negras ni servicios externos de pago) y genera actividades de refuerzo con una explicacion fundamentada para cada estudiante.

---

## 2. Objetivo General y Alcance del MVP

Disenar, construir y desplegar un sistema web completo compuesto por una API REST en Python y un cliente SPA en Nuxt 4, integrados con Firebase Cloud Firestore y Firebase Authentication, cumpliendo con las tres revisiones academicas oficiales:

1. **Revision 1 (19 de noviembre de 2026):** Monorepo configurado, autenticacion con distincion de roles (docente y estudiante), persistencia inicial en Firestore para usuarios y cursos, diseno base navegable y endpoints de salud y sesion.
2. **Revision 2 (26 de noviembre de 2026):** Flujo completo de inscripcion, examen diagnostico en linea con resguardo de respuestas correctas en el backend, calificacion inmediata, motor de perfiles de dominio por tema y asignacion de recomendaciones adaptativas.
3. **Revision 3 (03 de diciembre de 2026):** Despliegue en la nube (Render para la API y Netlify para la aplicacion web), tablero analitico para el profesor con deteccion de temas criticos del grupo y suite con mas de diez pruebas automatizadas aprobadas.

---

## 3. Equipo de Desarrollo y Reparto de Responsabilidades

| Integrante | Usuario GitHub | Modulos a Cargo |
|---|---|---|
| **Fernando Daniel Tolentino Uribe (Daniel)** | `@ferchoesty-max` | Arquitectura monorepo, autenticacion en backend, motor del algoritmo adaptativo, perfiles de dominio, despliegue y pruebas base |
| **Maria Paula** | `@Paula743` | Endpoints de cursos y banco de preguntas, gestion de inscripciones e intentos, validaciones con Pydantic, reglas de Firestore y documentacion |
| **El Puga (Puga)** | `@Sheby400` | Frontend en Nuxt 4, diseno de pantallas para profesor y estudiante, componentes de examen interactivo, barras de dominio y tablero analitico |

---

## 4. Stack Tecnologico

- **Backend:** Python con Flask, Pydantic v2, Firebase Admin SDK, Pytest y Gunicorn.
- **Frontend:** Nuxt 4 (modo SPA), Vue 3, TypeScript, Tailwind CSS 4, DaisyUI 5, Pinia y Firebase Web SDK.
- **Persistencia y Acceso:** Firebase Cloud Firestore y Firebase Authentication.
- **Infraestructura de Despliegue:** Render (API) y Netlify (Frontend).

---

## 4.1 Despliegue Público en Producción (R3)

- **Aplicación Web (Netlify):** https://aulamentor-ai-ferch.netlify.app
- **API REST (Render):** https://aulamentor-api.onrender.com
- **Health Check API:** https://aulamentor-api.onrender.com/api/v1/health

*(Nota: la API corre en el plan gratuito de Render; tras unos minutos de inactividad la primera petición puede tardar ~20–40 segundos mientras despierta el contenedor.)*

## 4.2 Algoritmo Adaptativo Explicable

Al calificar un intento en el backend Python (`apps/api/src/services/adaptive_service.py`), cada reactivo se pondera por su dificultad (`1.0` básica, `1.5` intermedia, `2.0` avanzada) y se calcula el **Índice de Dominio por Tema (`0` a `100`)** combinando **70%** de aciertos ponderados y **30%** de consistencia por número de intentos:
- **`< 60` (`requiere_refuerzo`)**: recomienda actividad de nivel `1` (básico/conceptual) con justificación explícita de aciertos, dificultad e intento.
- **`60` – `84` (`en_progreso`)**: recomienda ejercicio práctico de nivel `2` (intermedio).
- **`>= 85` (`dominado`)**: recomienda reto de nivel `3` (avanzado).

---

## 5. Estructura del Monorepo

```text
aulamentor-ai/
├── apps/
│   ├── web/                  # Frontend en Nuxt 4 + Tailwind CSS + Pinia
│   └── api/                  # Backend en Python + Flask + Firebase Admin
├── firebase/
│   ├── firestore.rules       # Reglas de seguridad para Firestore
│   └── firestore.indexes.json
├── docs/
│   ├── revisiones/
│   │   ├── R1.md             # Bitacora y evidencia de Revision 1
│   │   ├── R2.md             # Bitacora y evidencia de Revision 2
│   │   └── R3.md             # Bitacora y evidencia de Revision 3
│   ├── architecture.md       # Diagrama de arquitectura y componentes
│   ├── model.md              # Especificacion de las 7 colecciones
│   ├── api.md                # Catalogo de endpoints REST
│   └── manual.md             # Guia de usuario y cuentas demo
├── tests/                    # Pruebas automatizadas de integracion
├── evidencias/               # Recursos visuales de entrega
├── .env.example              # Variables de entorno modelo
├── firebase.json             # Configuracion de emuladores y reglas
├── netlify.toml              # Configuracion de publicacion en Netlify
├── render.yaml               # Configuracion de publicacion en Render
├── package.json              # Scripts raiz del monorepo
└── README.md
```

---

## 6. Instalacion y Puesta en Marcha Local

### Requisitos Previos
- Node.js version 20 o superior y npm version 10 o superior.
- Python version 3.11 o superior con pip.
- Firebase CLI (`firebase-tools`) y Java 17+ si se ejecuta con Firebase Emulators en local.

### Preparacion de Variables
Crear los archivos `.env` en la raiz y en `apps/web/.env` tomando como referencia `.env.example` (sin subir secretos al repositorio):

```bash
cp .env.example .env
cp .env.example apps/web/.env
```

### Ejecucion en Local (Emuladores + Backend + Frontend)
1. **Emuladores de Firebase (Auth + Firestore + UI en `http://127.0.0.1:4000`):**
```bash
npm run dev:firebase
```
2. **Backend Flask (`http://127.0.0.1:8000`):**
```bash
pip install -r apps/api/requirements.txt
npm run dev:api
```
Verificacion de estado:
```bash
curl http://127.0.0.1:8000/api/v1/health
```
3. **Cargar datos semilla ficticios:**
```bash
# Semilla básica (1 curso y 9 preguntas en Firestore)
python apps/api/scripts/seed_courses.py --teacher-uid mock-teacher-uid --teacher-name "Usuario Teacher"

# Semilla completa R3 en Firebase Auth y Firestore (4 cursos, 36 reactivos seed, 5 cuentas demo e intentos diferenciados)
python apps/api/scripts/seed_demo_r3.py
```
4. **Frontend Nuxt 4 (`http://localhost:3000`):**
```bash
npm install
npm run dev:web
```

### Ejecucion de Pruebas y Verificaciones
Desde la raiz del proyecto (**50/50 pruebas aprobadas** en `pytest`):
```bash
python -m pytest tests -v
npm run typecheck
npm run build:web
```

---

## 7. Cuentas de Prueba Ficticias (Producción y Entorno Demo)

Todas las cuentas demo están listas en producción (`https://aulamentor-ai-ferch.netlify.app/login`) o se pueden crear desde la pestaña **Registrarse**:

| Rol | Cuenta Ficticia | Contraseña Demo | Perfil / Uso en Demo |
|---|---|---|---|
| **Docente** | `docente@aulamentor.test` | `Docente123!` | 4 cursos (`EDA-101`, `BD-201`, `WEB-301`, `PY-102`), 36 reactivos y analítica grupal |
| **Alumno 1** | `alumno1@aulamentor.test` | `Alumno123!` | Perfil fuerte en *Arreglos y Listas* (`100%`) y refuerzo en *Árboles Binarios* (`22.22%`) |
| **Alumno 2** | `alumno2@aulamentor.test` | `Alumno123!` | Perfil opuesto al Alumno 1 (`22.22%` en *Arreglos* y `100%` en *Árboles* y *Grafos*) |
| **Alumno 3** | `alumno3@aulamentor.test` | `Alumno123!` | Múltiples intentos e historial con refuerzo manual asignado por el docente |
| **Alumno 4** | `alumno4@aulamentor.test` | `Alumno123!` | Casos con bajo dominio para probar alertas grupales en `/teacher/analytics` |

*(Los tokens `mock-teacher` / `mock-student` están restringidos únicamente a la suite automatizada de `pytest`, verificado en `tests/test_security_hardening.py`.)*
