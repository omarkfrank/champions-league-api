import type { TeamJSON } from '../../domain/team.entity.js';

/**
 * DTO de saída do módulo Teams.
 *
 * DTOs protegem a API contra vazamento de detalhes internos da entidade e
 * deixam explícito o contrato retornado para clientes HTTP, mobile e front-end.
 */
export type TeamOutputDTO = TeamJSON;
