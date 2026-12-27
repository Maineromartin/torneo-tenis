export const ADMIN_PINS = {
  "1111": "Admin 1 (Mati)",
  "2222": "Admin 2"
};

export const INITIAL_TEAMS = [
  { id: "caro-puni", players: "Caro y Puni", teamName: "Caro y Puni" },
  { id: "cuggi-chino", players: "Cuggi y Chino", teamName: "Cuggi y Chino" },
  { id: "clari-franco", players: "Clari y Fran Co", teamName: "Clari y Fran Co" },
  { id: "chimi-lea", players: "Chimi y Lea", teamName: "Chimi y Lea" },
  { id: "flor-oreja", players: "Flor y Oreja", teamName: "Flor y Oreja" },
  { id: "maine-frangallo", players: "Maine y Fran Gallo", teamName: "Maine y Fran Gallo" }
];

export const INITIAL_MATCHES = [
  // Tanda 1
  { id: 1, round: 1, court: 1, teamA: "caro-puni", teamB: "cuggi-chino", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 2, round: 1, court: 2, teamA: "clari-franco", teamB: "chimi-lea", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 3, round: 1, court: 3, teamA: "flor-oreja", teamB: "maine-frangallo", scoreA: "", scoreB: "", status: "pendiente" },
  // Tanda 2
  { id: 4, round: 2, court: 1, teamA: "caro-puni", teamB: "chimi-lea", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 5, round: 2, court: 2, teamA: "cuggi-chino", teamB: "maine-frangallo", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 6, round: 2, court: 3, teamA: "clari-franco", teamB: "flor-oreja", scoreA: "", scoreB: "", status: "pendiente" },
  // Tanda 3
  { id: 7, round: 3, court: 1, teamA: "caro-puni", teamB: "maine-frangallo", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 8, round: 3, court: 2, teamA: "chimi-lea", teamB: "flor-oreja", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 9, round: 3, court: 3, teamA: "cuggi-chino", teamB: "clari-franco", scoreA: "", scoreB: "", status: "pendiente" },
  // Tanda 4
  { id: 10, round: 4, court: 1, teamA: "caro-puni", teamB: "flor-oreja", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 11, round: 4, court: 2, teamA: "maine-frangallo", teamB: "clari-franco", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 12, round: 4, court: 3, teamA: "chimi-lea", teamB: "cuggi-chino", scoreA: "", scoreB: "", status: "pendiente" },
  // Tanda 5
  { id: 13, round: 5, court: 1, teamA: "caro-puni", teamB: "clari-franco", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 14, round: 5, court: 2, teamA: "flor-oreja", teamB: "cuggi-chino", scoreA: "", scoreB: "", status: "pendiente" },
  { id: 15, round: 5, court: 3, teamA: "chimi-lea", teamB: "maine-frangallo", scoreA: "", scoreB: "", status: "pendiente" }
];