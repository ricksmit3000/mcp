declare global {
  namespace jest {
    interface Matchers<R> {
      /**
       * Matches a received array which contains all of the elements in the expected array if it's an empty array or null.
       * @example
       * expect.arrayContainingOrEmpty(['Alice', 'Bob']);
       */
      arrayContainingOrEmpty(argument: any): R;

      /**
       * Matches null or the type of a value
       * @example
       * expect.toBeTypeOrNull(Number);
       * expect("").toBeType(String);
       */
      toBeTypeOrNull(argument: any): R;

      /**
       * Matches null or any received object that recursively matches the expected properties
       * @example
       * expect.objectContainingOrNull({
       *      x: expect.any(Number),
       *      y: expect.any(Number),
       * })
       */
      objectContainingOrNull(argument: any): R;
    }

    interface Expect {
      /**
       * Matches a received array which contains all of the elements in the expected array if it's an empty array or null.
       * @example
       * expect.arrayContainingOrEmpty(['Alice', 'Bob']);
       */
      arrayContainingOrEmpty(argument: any);

      /**
       * Matches null or the type of a value
       * @example
       * expect.toBeTypeOrNull(Number);
       * expect("").toBeType(String);
       */
      toBeTypeOrNull(argument: any);

      /**
       * Matches null or any received object that recursively matches the expected properties
       * @example
       * expect.objectContainingOrNull({
       *      x: expect.any(Number),
       *      y: expect.any(Number),
       * })
       */
      objectContainingOrNull(argument: any);
    }
  }
}

const okResponse = {
  message: () => 'Ok',
  pass: true,
};

export const arrayContainingOrEmptyMatcher = (
  received: any,
  argument: any,
): jest.CustomMatcherResult => {
  try {
    expect(received).toEqual(expect.arrayContaining(argument));
    return okResponse;
  } catch (error) {
    return received === null || received.length === 0
      ? okResponse
      : {
          message: () => `expected ${received} to be ${argument} type or null`,
          pass: false,
        };
  }
};

export const toBeTypeOrNullMatcher = (
  received: any,
  argument: any,
): jest.CustomMatcherResult => {
  try {
    expect(received).toEqual(expect.any(argument));
    return okResponse;
  } catch (error) {
    return received === null
      ? okResponse
      : {
          message: () => `expected ${received} to be ${argument} type or null`,
          pass: false,
        };
  }
};

export const objectContainingOrNullMatcher = (
  received: any,
  argument: any,
): jest.CustomMatcherResult => {
  try {
    expect(received).toEqual(expect.objectContaining(argument));
    return okResponse;
  } catch (error) {
    return received === null
      ? okResponse
      : {
          message: () => `expected ${received} to be ${argument} type or null`,
          pass: false,
        };
  }
};

expect.extend({
  arrayContainingOrEmpty: arrayContainingOrEmptyMatcher,
  objectContainingOrNull: objectContainingOrNullMatcher,
  toBeTypeOrNull: toBeTypeOrNullMatcher,
});
