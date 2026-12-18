import { msErrorsFromValidationErrors } from './ng-control-state';
import { MS_DEFAULT_ERROR_MESSAGES, msResolveErrorMessage } from './error-messages';

describe('msErrorsFromValidationErrors', () => {
  const messages = (errors: Parameters<typeof msErrorsFromValidationErrors>[0]) =>
    msErrorsFromValidationErrors(errors).map((error) =>
      msResolveErrorMessage(error, MS_DEFAULT_ERROR_MESSAGES),
    );

  it('returns no errors for a valid control', () => {
    expect(msErrorsFromValidationErrors(null)).toEqual([]);
  });

  it('uses the same messages as Signal Forms for built-in validators', () => {
    expect(
      messages({
        required: true,
        email: true,
        minlength: { requiredLength: 8, actualLength: 3 },
        maxlength: { requiredLength: 20, actualLength: 25 },
        min: { min: 1, actual: 0 },
        max: { max: 10, actual: 11 },
        pattern: { requiredPattern: '^\\d+$', actualValue: 'a' },
      }),
    ).toEqual([
      'This field is required',
      'Enter an email address in the correct format, like name@example.com',
      'Enter at least 8 characters',
      'Enter 20 characters or fewer',
      'Enter a value of 1 or more',
      'Enter a value of 10 or less',
      'Enter a value in the correct format',
    ]);
  });

  it('takes a custom message from the error value', () => {
    expect(
      messages({
        postcode: 'Enter a postcode, like 51000',
        taken: { message: 'That username is taken' },
        unknown: true,
      }),
    ).toEqual(['Enter a postcode, like 51000', 'That username is taken', 'Check this field']);
  });
});
