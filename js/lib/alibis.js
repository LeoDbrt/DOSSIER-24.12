// Un alibi est solide s'il couvre l'heure demandée ET qu'un témoin peut le confirmer.
export const hasSolidAlibi = (t, hour) => t.witness === true && t.from <= hour && hour < t.to;
export const solidAlibis = (testimonies, hour) => testimonies.filter((t) => hasSolidAlibi(t, hour)).map((t) => t.id);
