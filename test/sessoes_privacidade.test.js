import test from "node:test";
import assert from "node:assert/strict";

import { sessaoController } from "../src/controllers/sessaoController.js";
import { Campaign, CampaignMember, Session } from "../src/models/index.js";

const CAMPANHA_ID = "campanha-sessoes-privadas";
const MESTRE_ID = "mestre-sessoes-privadas";
const JOGADOR_ID = "jogador-sessoes-privadas";

function makeRes() {
  const state = { statusCode: 200, jsonBody: null };
  const res = {
    status(code) {
      state.statusCode = code;
      return this;
    },
    json(data) {
      state.jsonBody = data;
      return this;
    },
  };
  return { res, state };
}

function stubCampaignAccess() {
  const originals = {
    campaignFindByPk: Campaign.findByPk,
    memberFindOne: CampaignMember.findOne,
  };
  Campaign.findByPk = async () => ({ id: CAMPANHA_ID, proprietarioId: MESTRE_ID });
  CampaignMember.findOne = async () => ({
    campanhaId: CAMPANHA_ID,
    usuarioId: JOGADOR_ID,
    papel: "jogador",
    bloqueado: false,
  });

  return () => {
    Campaign.findByPk = originals.campaignFindByPk;
    CampaignMember.findOne = originals.memberFindOne;
  };
}

test("sessões da campanha protegem o resumo e a preparação do mestre", async (t) => {
  await t.test("jogador membro não recebe dados privados da sessão", async () => {
    const restoreAccess = stubCampaignAccess();
    const originalFindAll = Session.findAll;
    let queriedSessions = false;
    Session.findAll = async () => {
      queriedSessions = true;
      return [{ resumo: "segredo do mestre", dadosExtras: { cenas: [] } }];
    };

    try {
      const { res, state } = makeRes();
      await sessaoController.listar({
        user: { id: JOGADOR_ID, username: "jogador", perfil: "jogador" },
        params: { campanhaId: CAMPANHA_ID },
        query: {},
      }, res);

      assert.equal(state.statusCode, 403);
      assert.equal(queriedSessions, false);
      assert.equal(state.jsonBody?.error, "Você não tem acesso a esta campanha.");
    } finally {
      Session.findAll = originalFindAll;
      restoreAccess();
    }
  });

  await t.test("jogador membro não consulta sessão privada por ID", async () => {
    const restoreAccess = stubCampaignAccess();
    const originalFindByPk = Session.findByPk;
    Session.findByPk = async () => ({
      id: "sessao-1",
      campanhaId: CAMPANHA_ID,
      resumo: "segredo do mestre",
      dadosExtras: { cenas: [] },
    });

    try {
      const { res, state } = makeRes();
      await sessaoController.obterPorId({
        user: { id: JOGADOR_ID, username: "jogador", perfil: "jogador" },
        params: { id: "sessao-1" },
      }, res);

      assert.equal(state.statusCode, 403);
      assert.equal(state.jsonBody?.error, "Você não tem acesso a esta campanha.");
    } finally {
      Session.findByPk = originalFindByPk;
      restoreAccess();
    }
  });

  await t.test("mestre proprietário continua podendo listar sessões", async () => {
    const restoreAccess = stubCampaignAccess();
    const originalFindAll = Session.findAll;
    const sessions = [{ id: "sessao-1", resumo: "preparação privada" }];
    Session.findAll = async () => sessions;

    try {
      const { res, state } = makeRes();
      await sessaoController.listar({
        user: { id: MESTRE_ID, username: "mestre", perfil: "mestre" },
        params: { campanhaId: CAMPANHA_ID },
        query: {},
      }, res);

      assert.equal(state.statusCode, 200);
      assert.deepEqual(state.jsonBody, sessions);
    } finally {
      Session.findAll = originalFindAll;
      restoreAccess();
    }
  });
});