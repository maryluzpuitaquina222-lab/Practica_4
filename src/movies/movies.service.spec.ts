import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, ObjectLiteral } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { Movie, Genre } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { SearchMoviesDto } from './dto/search-movies.dto';

type MockRepository<T extends ObjectLiteral = any> = Partial<
  Record<keyof Repository<T>, jest.Mock>
>;

const createMockRepository = (): MockRepository<Movie> => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
  merge: jest.fn(),
  remove: jest.fn(),
});

const movieData: CreateMovieDto = {
  title: 'Inception',
  director: 'Christopher Nolan',
  genre: Genre.SCIFI,
  year: 2010,
  rating: 8.8,
  synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
};

const mockMovie: Movie = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  ...movieData,
  synopsis: movieData.synopsis ?? '', // ✅ corregido
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('MoviesService', () => {
  let service: MoviesService;
  let repository: MockRepository<Movie>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        { provide: getRepositoryToken(Movie), useValue: createMockRepository() },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    repository = module.get<MockRepository<Movie>>(getRepositoryToken(Movie));
  });

  afterEach(() => jest.clearAllMocks());

  it('El servicio debe estar definido', () => {
    expect(service).toBeDefined();
  });

  // 🔹 create
  describe('create', () => {
    it('Debe crear y retornar una película', async () => {
      repository.create?.mockReturnValue(mockMovie);
      repository.save?.mockResolvedValue(mockMovie);

      const result = await service.create(movieData);

      expect(repository.create).toHaveBeenCalledWith(movieData);
      expect(repository.save).toHaveBeenCalledWith(mockMovie);
      expect(result).toEqual(mockMovie);
    });
  });

  // 🔹 findOne
  describe('findOne', () => {
    it('Debe retornar una película existente', async () => {
      repository.findOneBy?.mockResolvedValue(mockMovie);
      const result = await service.findOne(mockMovie.id);
      expect(result).toEqual(mockMovie);
    });

    it('Debe lanzar NotFoundException si no existe', async () => {
      repository.findOneBy?.mockResolvedValue(null);
      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  // 🔹 update
  describe('update', () => {
    it('Debe actualizar una película existente', async () => {
      const dto: UpdateMovieDto = { title: 'Updated Title' };
      repository.findOneBy?.mockResolvedValue(mockMovie);
      repository.merge?.mockImplementation((movie, update) => ({ ...movie, ...update }));
      repository.save?.mockResolvedValue({ ...mockMovie, ...dto });

      const result = await service.update(mockMovie.id, dto);
      expect(repository.merge).toHaveBeenCalled();
      expect(result.title).toBe('Updated Title');
    });
  });

  // 🔹 remove
  describe('remove', () => {
    it('Debe eliminar una película existente', async () => {
      repository.findOneBy?.mockResolvedValue(mockMovie);
      repository.remove?.mockResolvedValue(undefined);

      await service.remove(mockMovie.id);
      expect(repository.remove).toHaveBeenCalledWith(mockMovie);
    });
  });

  // 🔹 search (B1–B6)
  describe('search', () => {
    it('B1: sin filtros retorna todas', async () => {
      repository.find?.mockResolvedValue([mockMovie]);
      const result = await service.search({});
      expect(repository.find).toHaveBeenCalledWith({ where: {} });
      expect(result).toEqual([mockMovie]);
    });

    it('B2: filtrar por género', async () => {
      await service.search({ genre: Genre.DRAMA }); // ✅ enum
      expect(repository.find).toHaveBeenCalledWith({ where: { genre: Genre.DRAMA } });
    });

    it('B3: filtrar por año', async () => {
      await service.search({ year: 2010 });
      expect(repository.find).toHaveBeenCalledWith({ where: { year: 2010 } });
    });

    it('B4: filtrar por minRating', async () => {
      await service.search({ minRating: 8.0 });
      expect(repository.find).toHaveBeenCalledWith({
        where: { rating: MoreThanOrEqual(8.0) },
      });
    });

    it('B5: combinación de filtros', async () => {
      await service.search({ genre: Genre.DRAMA, year: 1994, minRating: 9.0 }); // ✅ enum
      expect(repository.find).toHaveBeenCalledWith({
        where: { genre: Genre.DRAMA, year: 1994, rating: MoreThanOrEqual(9.0) },
      });
    });

    it('B6: resultado vacío', async () => {
      repository.find?.mockResolvedValue([]);
      const result = await service.search({});
      expect(result).toEqual([]);
    });
  });
});

// unit tests for search