import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../../../config/env.js";
import { AppError } from "../../../../shared/errors/app-error.js";
import type { AuthTokenPayload } from "../../domain/auth-token-payload.js";
import type { AuthTokenService } from "../../domain/auth-token.service.js";

/**
 * Implementação simples de JWT HS256 usando crypto nativo do Node.js.
 *
 * Em projetos corporativos, bibliotecas mais complexas podem ser usadas para cobrir
 * mais algoritmos e casos avançados. Aqui o objetivo é manter o projeto sem
 * dependência extra e demonstrar o funcionamento seguro do fluxo Bearer Token.
 */
export class HmacJwtService implements AuthTokenService {
  private readonly algorithm = "sha256";

  public sign(payload: Omit<AuthTokenPayload, "iat" | "exp">): string {
    const issuedAt = Math.floor(Date.now() / 1000);
    const expiresAt = issuedAt + env.jwtExpiresInSeconds;

    const header = {
      alg: "HS256",
      typ: "JWT",
    };

    const tokenPayload: AuthTokenPayload = {
      ...payload,
      iat: issuedAt,
      exp: expiresAt,
    };

    const encodedHeader = this.encodeJson(header);
    const encodedPayload = this.encodeJson(tokenPayload);
    const unsignedToken = `${encodedHeader}.${encodedPayload}`;
    const signature = this.signData(unsignedToken);

    return `${unsignedToken}.${signature}`;
  }

  public verify(token: string): AuthTokenPayload {
    const [encodedHeader, encodedPayload, receivedSignature] = token.split(".");

    if (!encodedHeader || !encodedPayload || !receivedSignature) {
      throw new AppError(
        "Invalid authentication token.",
        401,
        "AUTH_INVALID_TOKEN",
      );
    }

    const unsignedToken = `${encodedHeader}.${encodedPayload}`;
    const expectedSignature = this.signData(unsignedToken);

    if (!this.safeSignatureCompare(receivedSignature, expectedSignature)) {
      throw new AppError(
        "Invalid authentication token.",
        401,
        "AUTH_INVALID_TOKEN",
      );
    }

    const payload = this.decodePayload(encodedPayload);
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp <= now) {
      throw new AppError(
        "Authentication token expired.",
        401,
        "AUTH_TOKEN_EXPIRED",
      );
    }

    return payload;
  }

  private encodeJson(value: unknown): string {
    return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
  }

  private signData(data: string): string {
    return createHmac(this.algorithm, env.jwtSecret)
      .update(data)
      .digest("base64url");
  }

  private safeSignatureCompare(
    receivedSignature: string,
    expectedSignature: string,
  ): boolean {
    const receivedBuffer = Buffer.from(receivedSignature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (receivedBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(receivedBuffer, expectedBuffer);
  }

  private decodePayload(encodedPayload: string): AuthTokenPayload {
    try {
      const parsedPayload = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf8"),
      ) as AuthTokenPayload;

      if (
        parsedPayload.sub !== "admin" ||
        typeof parsedPayload.email !== "string" ||
        parsedPayload.role !== "ADMIN" ||
        typeof parsedPayload.iat !== "number" ||
        typeof parsedPayload.exp !== "number"
      ) {
        throw new Error("Invalid payload shape.");
      }

      return parsedPayload;
    } catch {
      throw new AppError(
        "Invalid authentication token.",
        401,
        "AUTH_INVALID_TOKEN",
      );
    }
  }
}
