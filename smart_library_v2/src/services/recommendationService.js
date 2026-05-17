export function getRecommendations(user, allBooks) {
  if (!user) return allBooks.slice(0, 4);
  const prefs = user.preferences || [];
  const borrowed = user.borrowHistory || [];
  const scored = allBooks
    .filter(b => !borrowed.includes(b.id))
    .map(b => {
      let score = b.rating * 10 + b.borrows * 0.1;
      prefs.forEach(p => {
        if (b.tags.some(t => t.toLowerCase().includes(p.toLowerCase()))) score += 30;
      });
      if (b.dept === user.dept) score += 20;
      return { ...b, aiScore: Math.round(score) };
    });
  return scored.sort((a,b) => b.aiScore - a.aiScore).slice(0,6);
}
