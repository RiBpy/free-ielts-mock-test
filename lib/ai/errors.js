export class EvaluationError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = "EvaluationError";
    this.code = code;
    if (cause) this.cause = cause;
  }
}

const STATUS = {
  not_configured: 503,
  provider_config: 503,
  unavailable: 503,
  rate_limited: 429,
  quota_exhausted: 429,
  local_rate_limited: 429,
  timeout: 504,
  refused: 422,
  truncated: 502,
  malformed: 502,
  provider_error: 502,
  invalid_input: 400,
};

export function errorStatus(code) {
  return STATUS[code] ?? 500;
}
