import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Movies E2E - /movies/search', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        errorHttpStatusCode: 422,
      }),
    );
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
    await dataSource.query('DELETE FROM movies');

    // 🔹 Sembrar dataset inicial
    await dataSource.query(`
      INSERT INTO movies (id, title, director, genre, year, rating, synopsis, "createdAt", "updatedAt")
      VALUES
      (uuid_generate_v4(), 'Inception', 'C. Nolan', 'sci-fi', 2010, 8.8, 'Dreams within dreams', NOW(), NOW()),
      (uuid_generate_v4(), 'Interstellar', 'C. Nolan', 'sci-fi', 2014, 8.6, 'Space exploration', NOW(), NOW()),
      (uuid_generate_v4(), 'The Godfather', 'F. Coppola', 'drama', 1972, 9.2, 'Mafia family saga', NOW(), NOW()),
      (uuid_generate_v4(), 'Pulp Fiction', 'Q. Tarantino', 'drama', 1994, 8.9, 'Non-linear storytelling', NOW(), NOW()),
      (uuid_generate_v4(), 'The Dark Knight', 'C. Nolan', 'action', 2008, 9.0, 'Batman vs Joker', NOW(), NOW()),
      (uuid_generate_v4(), 'Toy Story', 'J. Lasseter', 'animation', 1995, 8.3, 'Animated toys adventure', NOW(), NOW());
    `);
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM movies');
    await app.close();
  });

  // 🔹 D1: sin filtros
  it('D1: GET /movies/search retorna todas las películas', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search').expect(200);
    expect(res.body.length).toBe(6);
  });

  // 🔹 D2: filtro por género
  it('D2: GET /movies/search?genre=sci-fi retorna 2 películas', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?genre=sci-fi').expect(200);
    expect(res.body.map((m: any) => m.title)).toEqual(expect.arrayContaining(['Inception', 'Interstellar']));
  });

  // 🔹 D3: filtro por año
  it('D3: GET /movies/search?year=1994 retorna Pulp Fiction', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?year=1994').expect(200);
    expect(res.body[0].title).toBe('Pulp Fiction');
  });

  // 🔹 D4: filtro por minRating
  it('D4: GET /movies/search?minRating=9.0 retorna 2 películas', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?minRating=9.0').expect(200);
    expect(res.body.map((m: any) => m.title)).toEqual(expect.arrayContaining(['The Godfather', 'The Dark Knight']));
  });

  // 🔹 D5: combinación de filtros
  it('D5: GET /movies/search?genre=drama&minRating=9.0 retorna The Godfather', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?genre=drama&minRating=9.0').expect(200);
    expect(res.body[0].title).toBe('The Godfather');
  });

  // 🔹 D6: género sin coincidencias
  it('D6: GET /movies/search?genre=horror retorna array vacío', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?genre=horror').expect(200);
    expect(res.body).toEqual([]);
  });

  // 🔹 D7: año sin coincidencias
  it('D7: GET /movies/search?year=2030 retorna array vacío', async () => {
    const res = await request(app.getHttpServer()).get('/movies/search?year=2030').expect(200);
    expect(res.body).toEqual([]);
  });

  // 🔹 D8: parámetro inválido
  it('D8: GET /movies/search?year=invalid retorna 422', async () => {
    await request(app.getHttpServer()).get('/movies/search?year=invalid').expect(422);
  });
});
 
// e2e tests for search