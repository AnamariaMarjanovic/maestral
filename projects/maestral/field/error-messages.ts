import { InjectionToken, Provider } from '@angular/core';

/** The parts of a validation error that Maestral needs to describe it. */
export interface MsValidationError {
  readonly kind: string;
  readonly message?: string;
}

/**
 * Reads a detail such as `minLength` or `max` from a validation error, for
 * messages that mention the limit.
 *
 * ```ts
 * minLength: (error) => `Use at least ${msErrorDetail(error, 'minLength')} characters`
 * ```
 */
export function msErrorDetail(error: MsValidationError, key: string): unknown {
  return (error as unknown as Record<string, unknown>)[key];
}

/** Builds a human-readable message for one kind of validation error. */
export type MsErrorMessageFn = (error: MsValidationError) => string;

/** Messages keyed by validation error kind (`required`, `email`, ...). */
export type MsErrorMessages = Readonly<Record<string, MsErrorMessageFn>>;

/**
 * Default English messages for Angular's built-in validators. Wording follows
 * plain-language guidance: say what to do, not what went wrong.
 */
export const MS_DEFAULT_ERROR_MESSAGES: MsErrorMessages = {
  required: () => 'This field is required',
  email: () => 'Enter an email address in the correct format, like name@example.com',
  minLength: (e) => `Enter at least ${msErrorDetail(e, 'minLength')} characters`,
  maxLength: (e) => `Enter ${msErrorDetail(e, 'maxLength')} characters or fewer`,
  min: (e) => `Enter a value of ${msErrorDetail(e, 'min')} or more`,
  max: (e) => `Enter a value of ${msErrorDetail(e, 'max')} or less`,
  pattern: () => 'Enter a value in the correct format',
};

/** Fallback when no message exists for an error kind. */
export const MS_FALLBACK_ERROR_MESSAGE = 'Check this field';

export const MS_ERROR_MESSAGES = new InjectionToken<MsErrorMessages>('MS_ERROR_MESSAGES', {
  providedIn: 'root',
  factory: () => MS_DEFAULT_ERROR_MESSAGES,
});

/**
 * Overrides or translates error messages. Messages not listed keep their
 * defaults.
 *
 * ```ts
 * providers: [provideMsErrorMessages({ required: () => 'Polje je obavezno' })]
 * ```
 */
export function provideMsErrorMessages(messages: MsErrorMessages): Provider {
  return {
    provide: MS_ERROR_MESSAGES,
    useValue: { ...MS_DEFAULT_ERROR_MESSAGES, ...messages },
  };
}

/**
 * Messages for one field, keyed by error kind: a text, or a function for
 * messages that need details of the error.
 *
 * ```html
 * <ms-field label="Email" [messages]="{ required: 'Enter your email address' }">
 * ```
 */
export type MsFieldMessages = Readonly<Record<string, string | MsErrorMessageFn>>;

/** Field messages on top of the configured ones. */
export function msMergeFieldMessages(
  messages: MsErrorMessages,
  fieldMessages: MsFieldMessages | undefined,
): MsErrorMessages {
  if (!fieldMessages) {
    return messages;
  }
  const merged: Record<string, MsErrorMessageFn> = { ...messages };
  for (const [kind, message] of Object.entries(fieldMessages)) {
    merged[kind] = typeof message === 'string' ? () => message : message;
  }
  return merged;
}

/**
 * Resolves the text for an error. A message carried by the error itself (set
 * in the form schema, or returned by a custom validator) wins over the
 * configured messages.
 */
export function msResolveErrorMessage(error: MsValidationError, messages: MsErrorMessages): string {
  return error.message ?? messages[error.kind]?.(error) ?? MS_FALLBACK_ERROR_MESSAGE;
}

const elementMessages = new WeakMap<HTMLElement, (error: MsValidationError) => string>();

/**
 * Connects a control element to the field that describes its errors, so
 * the error summary uses the same wording as the field.
 */
export function msRegisterErrorMessages(
  element: HTMLElement,
  resolve: (error: MsValidationError) => string,
): void {
  elementMessages.set(element, resolve);
}

/**
 * The message for an error of the control `element`: from its field when the
 * element is inside `<ms-field>` or `<ms-fieldset>`, otherwise from `messages`.
 */
export function msErrorMessageFor(
  element: HTMLElement | null,
  error: MsValidationError,
  messages: MsErrorMessages,
): string {
  const resolve = element ? elementMessages.get(element) : undefined;
  return resolve ? resolve(error) : msResolveErrorMessage(error, messages);
}
