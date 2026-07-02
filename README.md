# Tarea 4 - Pruebas de Rendimiento con Apache JMeter

## Materia
INF780 - Verificación y Validación de Software

## Descripción

En esta práctica se realizaron pruebas de rendimiento sobre una API REST de películas desarrollada con NestJS, TypeORM y PostgreSQL.

Se implementaron los siguientes tipos de pruebas utilizando Apache JMeter:

- Smoke Test
- Prueba de Carga (Load Test)
- Prueba de Estrés (Stress Test)
- Prueba de Picos (Spike Test)

## Tecnologías Utilizadas

- Node.js
- NestJS
- TypeORM
- PostgreSQL
- Apache JMeter 5.6.3
- Java 17

## Requisitos

- Node.js instalado
- PostgreSQL instalado y configurado
- Java 17 o superior
- Apache JMeter 5.6.3

## Instalación

Clonar el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
```

Ingresar al proyecto:

```bash
cd INF780-MoviesApi
```

Instalar dependencias:

```bash
npm install
```

## Ejecución de la API

Iniciar el servidor:

```bash
npm run start:dev
```

La API estará disponible en:

```text
http://localhost:3000/movies
```

## Endpoints utilizados

### Obtener todas las películas

```http
GET /movies
```

### Obtener una película por ID

```http
GET /movies/:id
```

### Crear una película

```http
POST /movies
```

Ejemplo de Body:

```json
{
  "title": "Avatar",
  "director": "James Cameron",
  "genre": "sci-fi",
  "year": 2009,
  "rating": 8.5
}
```

## Planes de prueba JMeter

Los archivos de prueba se encuentran en la carpeta:

```text
jmeter/
```

### Smoke Test

```text
smoke.jmx
```

### Prueba de Carga

```text
carga.jmx
```

### Prueba de Estrés

```text
estres.jmx
```

### Prueba de Picos

```text
picos.jmx
```

## Ejecución de pruebas en modo no GUI

### Smoke Test

```bash
jmeter -n -t jmeter/smoke.jmx -l smoke.jtl
```

### Prueba de Carga

```bash
jmeter -n -t jmeter/carga.jmx -l carga.jtl
```

### Prueba de Estrés

```bash
jmeter -n -t jmeter/estres.jmx -l estres.jtl
```

### Prueba de Picos

```bash
jmeter -n -t jmeter/picos.jmx -l picos.jtl
```

## Estructura del proyecto

```text
INF780-MoviesApi
│
├── informe/
├── jmeter/
├── capturas/
├── src/
├── test/
└── README.md
```
