function normalize(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findBestToolMatch(rawQuery, toolsList) {
  const query = normalize(rawQuery);
  if (!query) return null;

  const tokens = query.split(" ").filter(Boolean);
  let best = null;

  for (const tool of toolsList) {
    let score = 0;
    let matchedPresetId = null;

    const slugWords = normalize(tool.slug.replace(/-/g, " "));
    const nameNorm = normalize(tool.name);
    const shortNorm = normalize(tool.shortName || "");

    if (query === tool.slug || query === slugWords || query === nameNorm || query === shortNorm) {
      score += 100;
    } else if (nameNorm.includes(query) || slugWords.includes(query)) {
      score += 65;
    }

    for (const kw of tool.keywords || []) {
      const kwNorm = normalize(kw);
      if (query === kwNorm) {
        score += 90;
      } else if (query.includes(kwNorm) || kwNorm.includes(query)) {
        score += 50;
      }
    }

    for (const token of tokens) {
      if (token.length < 2) continue;
      if (nameNorm.includes(token) || slugWords.includes(token)) score += 15;
      if ((tool.keywords || []).some((kw) => normalize(kw).includes(token))) {
        score += 15;
      }
    }

    for (const preset of tool.presets || []) {
      const presetLabelNorm = normalize(preset.label);
      const presetIdWords = normalize(preset.id.replace(/-/g, " "));
      let presetScore = 0;

      if (query.includes(presetIdWords) || presetLabelNorm.includes(query)) {
        presetScore += 35;
      }
      for (const token of tokens) {
        if (token.length >= 2 && (presetLabelNorm.includes(token) || presetIdWords.includes(token))) {
          presetScore += 20;
        }
      }

      if (presetScore > 0) {
        score += presetScore;
        matchedPresetId = preset.id;
      }
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { tool, score, presetId: matchedPresetId };
    }
  }

  return best;
}

export function getSuggestions(rawQuery, toolsList, limit = 5) {
  const query = normalize(rawQuery);
  if (!query) return [];

  const tokens = query.split(" ").filter(Boolean);

  return toolsList
    .map((tool) => {
      let score = 0;
      const haystack = normalize(
        [
          tool.slug.replace(/-/g, " "),
          tool.name,
          tool.shortName,
          tool.summary,
          ...(tool.keywords || []),
          ...((tool.presets || []).map((p) => p.label)),
        ].join(" ")
      );

      if (haystack.includes(query)) score += 50;
      for (const token of tokens) {
        if (haystack.includes(token)) score += 20;
      }

      return { tool, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.tool);
}
