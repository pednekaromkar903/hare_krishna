interface MatchCandidate {
  id: string;
  name: string;
  features: string;
  lastSeen: string;
  medical: string;
  shortDescription?: string;
  photo?: string;
}

export interface MatchResult {
  candidate: MatchCandidate;
  similarityScore: number; // 0-100
  matchedTerms: string[];
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'at', 'in', 'on', 'of', 'and', 'or', 'near', 'with', 
  'wearing', 'has', 'with', 'requires', 'needs', 'about', 'to', 'from', 'was'
]);

export function findFuzzyMatches(
  searchQuery: string,
  candidates: MatchCandidate[],
  threshold: number = 10
): MatchResult[] {
  if (!searchQuery.trim()) return [];

  // Normalize and tokenize search query
  const queryTokens = searchQuery
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
    .split(/\s+/)
    .filter(token => token && !STOP_WORDS.has(token));

  if (queryTokens.length === 0) return [];

  const results: MatchResult[] = [];

  for (const candidate of candidates) {
    // Combine candidate search fields including shortDescription
    const candidateText = `${candidate.name} ${candidate.features} ${candidate.shortDescription || ''} ${candidate.lastSeen} ${candidate.medical}`.toLowerCase();
    
    // Tokenize candidate text
    const candidateTokens = candidateText
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
      .split(/\s+/)
      .filter(token => token && !STOP_WORDS.has(token));

    const candidateTokenSet = new Set(candidateTokens);
    
    // Calculate Jaccard-like intersection
    let intersectionCount = 0;
    const matchedTerms: string[] = [];

    for (const qToken of queryTokens) {
      // Direct token match
      if (candidateTokenSet.has(qToken)) {
        intersectionCount++;
        matchedTerms.push(qToken);
      } else {
        // Substring / partial match
        let isSubstringMatch = false;
        for (const cToken of candidateTokens) {
          if (cToken.includes(qToken) || qToken.includes(cToken)) {
            isSubstringMatch = true;
            break;
          }
        }
        if (isSubstringMatch) {
          intersectionCount += 0.6; // partial weight
          matchedTerms.push(qToken);
        }
      }
    }

    if (matchedTerms.length === 0) continue;

    // Calculate score (0-100 scale)
    // Jaccard similarity percentage: |intersection| / |union| * 100
    // Union size is distinct tokens in search + candidate
    const unionSize = new Set([...queryTokens, ...candidateTokens]).size;
    
    let score = (intersectionCount / (unionSize || 1)) * 100;

    // Substring bonus: if search text matches parts of candidate directly
    let directBonus = 0;
    const cleanQuery = searchQuery.toLowerCase().trim();
    if (candidateText.includes(cleanQuery)) {
      directBonus += 25;
    } else {
      // Check each token substring occurrence
      for (const token of queryTokens) {
        if (candidateText.includes(token)) {
          directBonus += 8;
        }
      }
    }

    score = Math.min(100, score + directBonus);

    if (score >= threshold) {
      results.push({
        candidate,
        similarityScore: Math.round(score),
        matchedTerms: Array.from(new Set(matchedTerms))
      });
    }
  }

  // Sort descending by score
  return results.sort((a, b) => b.similarityScore - a.similarityScore);
}
