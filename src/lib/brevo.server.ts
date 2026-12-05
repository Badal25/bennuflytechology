type RuntimeEnvironment = Record<string, unknown>;

const BREVO_DIRECT_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_GATEWAY_URL = "https://connector-gateway.lovable.dev/brevo/smtp/email";

function readRuntimeSecret(name: string): string | undefined {
  const workerEnv = (
    globalThis as typeof globalThis & { __env__?: RuntimeEnvironment }
  ).__env__;
  const workerValue = workerEnv?.[name];
  if (typeof workerValue === "string" && workerValue.length > 0) {
    return workerValue;
  }

  const processValue = process.env[name];
  return typeof processValue === "string" && processValue.length > 0
    ? processValue
    : undefined;
}

export function isBrevoConfigured(): boolean {
  return Boolean(
    readRuntimeSecret("BREVO_DIRECT_API_KEY") ||
      readRuntimeSecret("BREVO_API_KEY"),
  );
}

export async function sendBrevoRequest(
  payload: Record<string, unknown>,
): Promise<Response> {
  const lovableApiKey = readRuntimeSecret("LOVABLE_API_KEY");
  const connectorKey = readRuntimeSecret("BREVO_API_KEY");
  const directApiKey = readRuntimeSecret("BREVO_DIRECT_API_KEY");

  if (directApiKey) {
    return fetch(BREVO_DIRECT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": directApiKey,
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  }

  if (lovableApiKey && connectorKey) {
    return fetch(BREVO_GATEWAY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableApiKey}`,
        "X-Connection-Api-Key": connectorKey,
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  }

  // A standalone Worker can keep using its own provider key in BREVO_API_KEY.
  if (!lovableApiKey && connectorKey) {
    return fetch(BREVO_DIRECT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": connectorKey,
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  }

  throw new Error("Brevo credentials are not configured.");
}