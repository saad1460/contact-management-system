import { InitialsPipe } from './initials.pipe';

describe('InitialsPipe', () => {
  let pipe: InitialsPipe;

  beforeEach(() => {
    pipe = new InitialsPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return uppercase initials from first and last name', () => {
    expect(pipe.transform('Jane', 'Smith')).toBe('JS');
  });

  it('should handle lowercase names', () => {
    expect(pipe.transform('john', 'doe')).toBe('JD');
  });

  it('should handle names with leading/trailing spaces', () => {
    expect(pipe.transform('  Alice  ', '  Brown  ')).toBe('AB');
  });

  it('should return a single initial when last name is empty', () => {
    expect(pipe.transform('Alice', '')).toBe('A');
  });

  it('should return empty string when both names are empty', () => {
    expect(pipe.transform('', '')).toBe('');
  });
});
