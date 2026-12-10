export const ROOT_ID = 'root';

let counter = 0;

export const createId = (prefix = 'state'): string => {
  const cryptoApi = globalThis.crypto as Crypto | undefined;

  if (cryptoApi?.randomUUID) {
    return `${prefix}:${cryptoApi.randomUUID()}`;
  }

  counter += 1;
  return `${prefix}:${Date.now().toString(36)}:${counter}`;
};
