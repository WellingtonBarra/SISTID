export const API_BASE =
  ['localhost', '127.0.0.1'].includes(location.hostname) && location.port !== '8000'
    ? 'http://127.0.0.1:8000'
    : ''
