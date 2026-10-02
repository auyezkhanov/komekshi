export const CODE_LENGTH = 4;

// Shared by form inputs (maxLength/max) and server-side validation. Price
// must also fit the Postgres `integer` column the profile is stored in.
export const MAX_PRICE = 10_000_000;
export const NAME_MAX = 60;
export const BIO_MAX = 1000;
export const COMMENT_MAX = 1000;
export const BOOKING_NOTE_MAX = 500;
export const OFFER_PITCH_MAX = 500;
export const MESSAGE_MAX = 1000;
