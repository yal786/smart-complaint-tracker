const PRIORITY_RULES = [
  {
    priority: 'critical',
    keywords: [
      'fire', 'smoke', 'sparks', 'electric shock', 'short circuit',
      'gas leak', 'explosion', 'burning', 'flame', 'electrocuted'
    ]
  },
  {
    priority: 'high',
    keywords: [
      'water leakage', 'flooding', 'network down', 'server down',
      'power outage', 'no electricity', 'internet not working',
      'sewage', 'roof leaking', 'data loss'
    ]
  },
  {
    priority: 'medium',
    keywords: [
      'slow wifi', 'fan not working', 'light issue', 'flickering',
      'ac not working', 'projector issue', 'tap dripping',
      'door not closing', 'window broken'
    ]
  },
  {
    priority: 'low',
    keywords: [
      'broken chair', 'paint issue', 'cleaning request',
      'dustbin full', 'notice board', 'furniture scratched',
      'whiteboard marker', 'bulb fused'
    ]
  }
];

/**
 * Analyzes complaint title + description and suggests a priority level.
 * Returns: { suggestedPriority, matchedKeyword, confidence }
 */
const suggestPriority = (title = '', description = '') => {
  const text = `${title} ${description}`.toLowerCase();

  for (const rule of PRIORITY_RULES) {
    const matched = rule.keywords.find(keyword => text.includes(keyword));
    if (matched) {
      return {
        suggestedPriority: rule.priority,
        matchedKeyword: matched,
        autoTagged: true
      };
    }
  }

  // Default fallback
  return {
    suggestedPriority: 'medium',
    matchedKeyword: null,
    autoTagged: false
  };
};

module.exports = { suggestPriority };