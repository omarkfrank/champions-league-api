import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Match } from "../src/modules/matches/domain/match.entity.js";
import { Player } from "../src/modules/players/domain/player.entity.js";
import { StandingRow } from "../src/modules/standings/domain/standing-row.entity.js";
import { Team } from "../src/modules/teams/domain/team.entity.js";
import { TeamSlug } from "../src/modules/teams/domain/value-objects/team-slug.value-object.js";

/**
 * Testes de domínio.
 *
 * Estes testes validam regras internas das entidades e value objects sem subir
 * Express, sem executar rotas HTTP e sem depender de banco de dados. Esse tipo
 * de teste é rápido, isolado e ajuda a proteger o coração da aplicação.
 */
describe("Domain Rules", () => {
  it("should normalize team slug consistently", () => {
    const slug = TeamSlug.create("  São Paulo FC!!!  ").toString();

    assert.equal(slug, "sao-paulo-fc");
  });

  it("should reject an empty team slug after normalization", () => {
    assert.throws(() => TeamSlug.create("***"), {
      message: "Team slug cannot be empty.",
    });
  });

  it("should create a team with generated slug and active status", () => {
    const team = Team.create({
      name: "Real Madrid",
      country: "Spain",
      coach: "Test Coach",
      stadium: "Santiago Bernabéu",
      foundedYear: 1902,
    });

    const output = team.toJSON();

    assert.equal(output.name, "Real Madrid");
    assert.equal(output.slug, "real-madrid");
    assert.equal(output.isActive, true);
    assert.equal(output.foundedYear, 1902);
    assert.ok(output.id);
    assert.ok(output.createdAt);
    assert.ok(output.updatedAt);
  });

  it("should update a team and refresh its slug when slug is provided", () => {
    const team = Team.create({
      name: "Old Team Name",
      country: "England",
      coach: "Old Coach",
      stadium: "Old Stadium",
    });

    team.update({
      name: "New Team Name",
      slug: "New Custom Slug",
      coach: "New Coach",
      isActive: false,
    });

    const output = team.toJSON();

    assert.equal(output.name, "New Team Name");
    assert.equal(output.slug, "new-custom-slug");
    assert.equal(output.coach, "New Coach");
    assert.equal(output.isActive, false);
  });

  it("should create and update a player domain entity", () => {
    const player = Player.create({
      teamId: "team-1",
      name: "Vinícius Júnior",
      position: "FORWARD",
      shirtNumber: 7,
      nationality: "Brazil",
    });

    player.update({
      position: "MIDFIELDER",
      shirtNumber: 10,
      nationality: "Brazilian",
      isActive: false,
    });

    const output = player.toJSON();

    assert.equal(output.teamId, "team-1");
    assert.equal(output.name, "Vinícius Júnior");
    assert.equal(output.position, "MIDFIELDER");
    assert.equal(output.shirtNumber, 10);
    assert.equal(output.nationality, "Brazilian");
    assert.equal(output.isActive, false);
  });

  it("should create a scheduled match and finish it when result is registered", () => {
    const match = Match.create({
      homeTeamId: "home-team-id",
      awayTeamId: "away-team-id",
      stage: "LEAGUE_PHASE",
      matchday: 1,
      matchDate: "2026-09-17T19:00:00.000Z",
    });

    assert.equal(match.toJSON().status, "SCHEDULED");

    match.registerResult({ homeScore: 2, awayScore: 1 });

    const output = match.toJSON();

    assert.equal(output.status, "FINISHED");
    assert.equal(output.homeScore, 2);
    assert.equal(output.awayScore, 1);
  });

  it("should calculate standing statistics for wins, draws and losses", () => {
    const standing = StandingRow.createEmpty({
      teamId: "team-1",
      teamName: "Test Team",
      teamSlug: "test-team",
      country: "Europe",
    });

    standing.registerMatch(3, 1);
    standing.registerMatch(2, 2);
    standing.registerMatch(0, 1);

    const output = standing.toJSON();

    assert.equal(output.played, 3);
    assert.equal(output.wins, 1);
    assert.equal(output.draws, 1);
    assert.equal(output.losses, 1);
    assert.equal(output.goalsFor, 5);
    assert.equal(output.goalsAgainst, 4);
    assert.equal(output.goalDifference, 1);
    assert.equal(output.points, 4);
  });
});
