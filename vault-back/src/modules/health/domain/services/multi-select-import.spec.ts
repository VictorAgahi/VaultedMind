import { parseImportedMultiSelect } from './multi-select-import.js';

const options = ['Stress', 'Insomnie', 'Mal, de tete'];

describe('parseImportedMultiSelect', () => {
  it('should split on semicolons', () => {
    // Arrange
    const cell = 'Stress; Insomnie';

    // Act
    const value = parseImportedMultiSelect(cell, options);

    // Assert
    expect(value).toBe('["Stress","Insomnie"]');
  });

  it('should split on commas when every piece is a declared option', () => {
    // Arrange
    const cell = 'Stress, Insomnie';

    // Act
    const value = parseImportedMultiSelect(cell, options);

    // Assert
    expect(value).toBe('["Stress","Insomnie"]');
  });

  it('should keep an option containing a comma whole', () => {
    // Arrange
    const cell = 'Mal, de tete';

    // Act
    const value = parseImportedMultiSelect(cell, options);

    // Assert
    expect(value).toBe('["Mal, de tete"]');
  });

  it('should store a single value as a one-item array', () => {
    // Arrange
    const cell = 'Stress';

    // Act
    const value = parseImportedMultiSelect(cell, options);

    // Assert
    expect(value).toBe('["Stress"]');
  });

  it('should return an empty value for a cell without any option', () => {
    // Arrange
    const cell = ' ; ';

    // Act
    const value = parseImportedMultiSelect(cell, options);

    // Assert
    expect(value).toBe('');
  });
});
