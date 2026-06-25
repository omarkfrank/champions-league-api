import type { PlayerJSON } from '../../domain/player.entity.js';

/**
 * DTO de saída do módulo Players.
 *
 * O DTO mantém o contrato de resposta explícito e evita que consumidores HTTP
 * dependam diretamente de detalhes internos da entidade de domínio.
 */
export type PlayerOutputDTO = PlayerJSON;
