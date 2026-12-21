import {
  parseMultiSelectValue,
  serializeMultiSelectValue,
} from './multi-select-value.js';

describe('multi-select value', () => {
  it('should read a stored JSON array', () => {
    // Arrange
    const raw = '["Stress","Insomnie"]';

    // Act
    const options = parseMultiSelectValue(raw);

    // Assert
    expect(options).toEqual(['Stress', 'Insomnie']);
  });

  it('should read a plain value saved before the conversion as one option', () => {
    // Arrange
    const raw = 'Stress';

    // Act
    const options = parseMultiSelectValue(raw);

    // Assert
    expect(options).toEqual(['Stress']);
  });

  it('should read an empty value as no option', () => {
    // Arrange
    const raw = '  ';

    // Act
    const options = parseMultiSelectValue(raw);

    // Assert
    expect(options).toEqual([]);
  });

  it('should keep a value that only looks like JSON as one option', () => {
    // Arrange
    const raw = '[brouillon';

    // Act
    const options = parseMultiSelectValue(raw);

    // Assert
    expect(options).toEqual(['[brouillon']);
  });

  it('should drop blanks and duplicates when serializing', () => {
    // Arrange
    const picked = ['Stress', ' ', 'Stress', 'Fatigue, lourde'];

    // Act
    const raw = serializeMultiSelectValue(picked);

    // Assert
    expect(raw).toBe('["Stress","Fatigue, lourde"]');
    expect(parseMultiSelectValue(raw)).toEqual(['Stress', 'Fatigue, lourde']);
  });

  it('should serialize no option as an empty value', () => {
    // Arrange
    const picked: string[] = [];

    // Act
    const raw = serializeMultiSelectValue(picked);

    // Assert
    expect(raw).toBe('');
  });
});
