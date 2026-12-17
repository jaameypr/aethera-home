/**
 * What the contact form accepts. The same numbers stand in the form's
 * `maxLength` and are checked again on the server, which is what counts.
 */
export const NAME_MAX = 100;
export const EMAIL_MAX = 254;
export const MESSAGE_MAX = 5000;

/** The whole request, with everything the browser adds around the fields. */
export const BODY_MAX = 64_000;

/** A form answered faster than this was not filled in by a person. */
export const MIN_AGE_MS = 3000;
/** A form older than this is asked to be sent once more. */
export const MAX_AGE_MS = 12 * 60 * 60 * 1000;

/** Anything that could start a new line or hide in a line. */
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;
/** The same, but a message may have line breaks and tabs. */
const CONTROL_IN_TEXT = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g;

const ADDRESS =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

/** A plain address: one line, no display name, nothing but the usual characters. */
export function isAddress(value: string): boolean {
  return value.length <= EMAIL_MAX && ADDRESS.test(value);
}

export interface Fields {
  name: string;
  email: string;
  message: string;
}

export type FieldErrors = Partial<Record<keyof Fields, string>>;

/**
 * The fields as they will be used, and what is wrong with them. A value with
 * a line break where none belongs is refused, not repaired: nobody types one
 * by accident.
 */
export function check(raw: Fields): { fields: Fields; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = raw.name.trim();
  const email = raw.email.trim();
  const message = raw.message.replace(/\r\n?/g, "\n").replace(CONTROL_IN_TEXT, "").trim();

  if (name.length > NAME_MAX) errors.name = `Please keep the name to ${NAME_MAX} characters.`;
  else if (CONTROL.test(name)) errors.name = "Please write the name in one line.";

  if (!email) errors.email = "Please give an e-mail address, so that we can answer.";
  else if (!isAddress(email)) errors.email = "This does not look like an e-mail address. Example: name@example.com";

  if (!message) errors.message = "Please write a message.";
  else if (message.length > MESSAGE_MAX) errors.message = `Please keep the message to ${MESSAGE_MAX} characters.`;

  return { fields: { name, email, message }, errors };
}
