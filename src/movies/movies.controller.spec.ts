import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { Genre } from './entities/movie.entity';

describe('MoviesController (Integration)', () => {
  let app: INestApplication;
  const mockMoviesService = { search: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [{ provide: MoviesService, useValue: mockMoviesService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        errorHttpStatusCode: 422,
      }),
    );
    await app.init();
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  // 🔹 C1: sin filtros
  it('C1: GET /movies/search sin filtros retorna 200 y array', async () => {
    mockMoviesService.search.mockResolvedValue([]);
    const res = await request(app.getHttpServer())
      .get('/movies/search')
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(mockMoviesService.search).toHaveBeenCalledWith({});
  });

  // 🔹 C2: filtro por género
  it('C2: GET /movies/search?genre=DRAMA retorna 200', async () => {
    mockMoviesService.search.mockResolvedValue([{ title: 'Drama Movie' }]);
    await request(app.getHttpServer())
      .get(`/movies/search?genre=${Genre.DRAMA}`) // ✅ enum
      .expect(200);
    expect(mockMoviesService.search).toHaveBeenCalledWith({ genre: Genre.DRAMA });
  });

  // 🔹 C3: filtro por año y minRating
  it('C3: GET /movies/search?year=2010&minRating=8.5 convierte a números', async () => {
    mockMoviesService.search.mockResolvedValue([{ title: 'Inception' }]);
    await request(app.getHttpServer())
      .get('/movies/search?year=2010&minRating=8.5')
      .expect(200);
    expect(mockMoviesService.search).toHaveBeenCalledWith({ year: 2010, minRating: 8.5 });
  });

  // 🔹 C4: género inválido
  it('C4: GET /movies/search?genre=invalid retorna 422', async () => {
    await request(app.getHttpServer()).get('/movies/search?genre=invalid').expect(422);
  });

  // 🔹 C5: año fuera de rango
  it('C5: GET /movies/search?year=1500 retorna 422', async () => {
    await request(app.getHttpServer()).get('/movies/search?year=1500').expect(422);
  });

  // 🔹 C6: minRating fuera de rango
  it('C6: GET /movies/search?minRating=11 retorna 422', async () => {
    await request(app.getHttpServer()).get('/movies/search?minRating=11').expect(422);
  });
});