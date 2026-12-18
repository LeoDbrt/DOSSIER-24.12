// Feuille de réponses du meneur de jeu, calculée à partir des données du jeu (donc toujours à jour).
import { MISSIONS } from '../../data/missions.js';
import { PLAYERS } from '../../data/players.js';
import { CHAPTERS } from '../../data/chapters.js';
import { CODE_ORDER, PROOFS, MODIFICATION_HOUR, PRINTS_CODE, PLANNING_CODE, BOOT_CODE, FINAL_CODES, CAVE_CODE } from '../../data/config.js';
import { SUSPECTS } from '../../data/suspects.js';
import { TIMELINES } from '../../data/ch3.js';
import { CODE_WORD, GRID, EXTRACTS, EXTRACT_ORDER, ASSISTANT } from '../../data/ch4.js';
import { badgeResult, LIAR, TRAIL, LULLABY, PROOF_CODES } from '../../data/ch5.js';
import { ACCUSATION, NIM } from '../../data/ch6.js';
import { NOTES } from '../../data/notes.js';
import { solidAlibis } from './alibis.js';
import { DECK } from '../missions/ch1-charly.js';

const SYMBOLS = { star: 'Étoile', bell: 'Cloche', snowflake: 'Flocon', tree: 'Sapin', gift: 'Cadeau',
  candle: 'Bougie', candy: 'Bonbon', sled: 'Traîneau', mitten: 'Moufle', moon: 'Lune' };

const ANSWER = {
  pairs: () => `Toucher les deux images « ${SYMBOLS[DECK.find((s, i) => DECK.indexOf(s) !== i)]} »`,
  glyphs: (m) => m.answers[0].toUpperCase(),
  binary: (m) => m.answers[0].toUpperCase(),
  noteWord: (m) => m.answers[0].toUpperCase(),
  inconsistencies: (m) => `Phrases ${m.letter.map((l, i) => (l.wrong ? i + 1 : null)).filter(Boolean).join(', ')}`,
  shadow: (m) => `Toucher l’image « ${SYMBOLS[m.correct]} »`,
  rhythm: (m) => `Réussir les ${m.length} manches, et le code ${PROOFS.studio[0]} s’affiche`,
  glitch: (m) => `${m.answers[0]} h`,
  alibis: (m) => {
    const [id] = solidAlibis(m.testimonies, MODIFICATION_HOUR);
    const name = m.testimonies.find((t) => t.id === id).name;
    const digit = PROOFS.alibi22h[0][m.player === 'celine' ? 0 : 1];
    return `Choisir « ${name} » et l’heure ${MODIFICATION_HOUR} h : reçoit le chiffre ${digit}`;
  },
  caesar: (m) => m.answers[0].toUpperCase(),
  grid: () => GRID.rows.map((r) => `${r} : ${GRID.colLabels[GRID.solution[r]]}`).join(', '),
  ordering: () => `${EXTRACT_ORDER.map((id) => EXTRACTS.find((x) => x.id === id).label).join(' → ')} (mélodie de Noël connue)`,
  maze: () => `Guider le lutin jusqu’à la sortie des 3 labyrinthes : gagne le mot-code « ${CODE_WORD} » à donner aux autres`,
  assistant: () => `Toucher les ${ASSISTANT.count} étoiles dans la grille d’images`,
  ghosts: (m) => `Attraper les ${m.count} cadeaux fantômes (un clic chacun) : le code ${PROOF_CODES.symbole} est à saisir à l’écran commun par un grand`,
  horloge: () => `${Math.floor(badgeResult() / 60)} h ${badgeResult() % 60} (le programme affiche ${badgeResult()} minutes depuis minuit) : reçoit le code ${PROOF_CODES.horloge}`,
  liar: () => `Désigner la déclaration de Pompon (« ${LIAR.statements.find((s) => s.lie).text} ») : reçoit le code ${PROOF_CODES.menteur}`,
  trail: () => `La piste qui arrive à la porte des serveurs part de ${TRAIL.labels[TRAIL.answer].toLowerCase()} : reçoit le code ${PROOF_CODES.botte}`,
  lullaby: () => `Rejouer ${LULLABY.map((n) => NOTES[n].solfege.toUpperCase()).join(', ')} : reçoit le code ${PROOF_CODES.melodie}`,
  steps: () => `Toucher les 6 empreintes dorées dans l’ordre, jusqu’à la botte, puis retrouver la vraie botte : elle contient la bande de Johan. Le téléphone affiche aussi un code (${BOOT_CODE}) à taper sur la télé pour montrer le message à tout le monde`,
  footprints: (m) => `Choisir ${m.correct.map((id) => SUSPECTS.find((s) => s.id === id).label).join(' et ')} : reçoit le code ${PRINTS_CODE}`,
  terminal: (m) => `Terminal de Pompon : lire LISEZMOI.txt, « cd /atelier », puis hiver, decembre, et « ls -a » pour voir le fichier caché .message_de_pompon.txt à lire avec « cat » : montre la cachette du cadeau (chambre de Terry), avec le code ${FINAL_CODES[m.finalOf]} à taper à l’écran commun`,
  mastermind: (m) => `Mastermind : trouver 4 flacons différents parmi 6 en 10 essais (combinaison au hasard à chaque partie), puis essuyer la buée du miroir : montre la cachette du cadeau (salle de bain), avec le code ${FINAL_CODES[m.finalOf]} à taper à l’écran commun`,
  nim: (m) => `Jeu des savonnettes (${NIM.start}, on en prend 1 à ${NIM.max}, celui qui prend la dernière perd) : prendre 1 au premier coup, puis compléter à ${NIM.max + 1} après chaque coup de Pompon (il en prend 2, on en prend 2). Montre la cachette du cadeau (salle de bain), avec le code ${FINAL_CODES[m.finalOf]} à taper à l’écran commun`,
  chrono: (m) => {
    const t = TIMELINES[m.timeline];
    const label = (id) => t.events.find((e) => e.id === id).label;
    return `${t.order.map(label).join(' → ')} : reçoit le chiffre ${PLANNING_CODE[['terry', 'celine', 'johan'].indexOf(m.player)]}`;
  },
};

const TUTO_HINT = 'Tuto animé : un exemple qui réussit, un exemple qui rate, puis « À toi ! » (l’ampoule le relance)';

function describe(m) {
  const player = PLAYERS.find((p) => p.id === m.player).firstName;
  const rewards = [];
  if (m.symbol) rewards.push(`symbole ${SYMBOLS[m.symbol]}`);
  if (m.digit !== undefined) rewards.push(`chiffre ${m.digit} (place ${CODE_ORDER.indexOf(m.digitFor) + 1})`);
  return { id: m.id, player, draft: Boolean(m.draft),
    answer: m.draft && m.kind !== 'caesar' ? 'En préparation' : ANSWER[m.kind](m),
    reward: rewards.join(', '),
    hints: m.hints.map((h) => (h.tuto ? TUTO_HINT : h.text)) };
}

function tvCodes(n) {
  if (n === 1) {
    const symbols = MISSIONS.filter((m) => m.chapter === 1).map((m) => SYMBOLS[m.symbol]);
    return [{ label: 'Les 5 symboles (ordre libre)', code: symbols.join(', ') }];
  }
  if (n === 2) return [{ label: 'Les alibis (Céline puis Johan)', code: PROOFS.alibi22h[0] }, { label: 'Le studio pop (Lou)', code: PROOFS.studio[0] }];
  if (n === 3) return [{ label: 'Les empreintes (Lou)', code: PRINTS_CODE }, { label: 'Le planning (Terry, Céline, Johan)', code: PLANNING_CODE },
    { label: 'Annonce de la botte (Charly, facultatif : ne bloque pas le chapitre)', code: BOOT_CODE }];
  if (n === 4) {
    const code = CODE_ORDER.map((p) => MISSIONS.find((m) => m.chapter === 4 && m.digitFor === p).digit).join('');
    return [{ label: 'Code secret du Pôle Nord', code }];
  }
  if (n === 5) {
    const label = { horloge: 'L’horloge (Terry)', menteur: 'Le menteur (Céline)', botte: 'La piste (Lou)', symbole: 'Les cadeaux fantômes (Charly)', melodie: 'La berceuse (Johan)' };
    return Object.entries(PROOF_CODES).map(([id, code]) => ({ label: label[id], code }));
  }
  if (n === 6) {
    const who = { terry: 'Terry', celine: 'Céline', johan: 'Johan' };
    return [{ label: `Accusation : désigner ${ACCUSATION.culprit === 'pompon' ? 'Pompon' : ACCUSATION.culprit} (Boulon, le technicien, est refusé), puis la conclusion de l’enquête s’affiche`, code: 'Pompon' },
      ...Object.entries(FINAL_CODES).map(([id, code]) => ({ label: `Étiquette du cadeau de ${who[id]} (à écrire sur le cadeau, tapée à la TV une fois le cadeau en main)`, code })),
      { label: 'Porte du sous-sol : le code s’affiche à la TV quand les trois cadeaux sont retrouvés', code: CAVE_CODE }];
  }
  return [];
}

export function answerSheet() {
  return CHAPTERS.map((c) => ({ n: c.n, title: c.title, minutes: `${c.startMin} à ${c.endMin} min`,
    missions: MISSIONS.filter((m) => m.chapter === c.n).map(describe), tv: tvCodes(c.n) }));
}
