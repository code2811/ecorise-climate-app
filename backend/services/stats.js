// Pilot metrics computed from plain arrays (pure, so it is easy to test).
// Objective 3: % of registered farmers with at least one practice update.
// Objective 4: average feedback rating as a satisfaction %.

const id = (v) => (v && v._id ? String(v._id) : String(v));

function computeStats({ farmers = [], advisories = [], logs = [], agents = [] }) {
  const farmerIds = new Set(farmers.map((f) => id(f._id)));
  const relevantLogs = logs.filter((l) => farmerIds.has(id(l.farmer)));

  // Practice updates = any log beyond the initial "recommended" entry
  const updated = new Set(
    relevantLogs.filter((l) => l.status !== 'recommended').map((l) => id(l.farmer))
  );

  // Latest status per farmer + practice
  const latest = new Map();
  [...relevantLogs]
    .sort((a, b) => new Date(a.visitDate || a.createdAt) - new Date(b.visitDate || b.createdAt))
    .forEach((l) => latest.set(`${id(l.farmer)}|${l.practice}`, l));

  const byPractice = {};
  for (const l of latest.values()) {
    const p = (byPractice[l.practice] ||= {
      practice: l.practice, recommended: 0, adopted: 0, partially_adopted: 0, not_adopted: 0, verified: 0,
    });
    p[l.status] += 1;
    if (l.verified) p.verified += 1;
  }
  const practices = Object.values(byPractice).map((p) => {
    const total = p.recommended + p.adopted + p.partially_adopted + p.not_adopted;
    return { ...p, total, adoptionRate: total ? Math.round(((p.adopted + p.partially_adopted) / total) * 100) : 0 };
  }).sort((a, b) => b.total - a.total);

  const ratings = advisories.map((a) => a.feedbackRating).filter((r) => typeof r === 'number');
  const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;

  const byAgent = agents.map((ag) => {
    const aId = id(ag._id);
    return {
      agentId: aId,
      name: ag.name,
      farmers: farmers.filter((f) => id(f.agent) === aId).length,
      advisories: advisories.filter((a) => id(a.agent) === aId).length,
      practiceUpdates: relevantLogs.filter((l) => id(l.agent) === aId && l.status !== 'recommended').length,
    };
  });

  return {
    totals: {
      farmers: farmers.length,
      femaleFarmers: farmers.filter((f) => f.gender === 'female').length,
      agents: agents.length,
      advisories: advisories.length,
      advisoriesDelivered: advisories.filter((a) => a.deliveredAt).length,
      practiceUpdates: relevantLogs.filter((l) => l.status !== 'recommended').length,
    },
    objective3: {
      farmersWithUpdate: updated.size,
      percent: farmers.length ? Math.round((updated.size / farmers.length) * 100) : 0,
      target: 70,
    },
    objective4: {
      responses: ratings.length,
      averageRating: avgRating === null ? null : Math.round(avgRating * 10) / 10,
      satisfactionPercent: avgRating === null ? null : Math.round((avgRating / 5) * 100),
      target: 75,
    },
    practices,
    byAgent,
  };
}

module.exports = { computeStats };
