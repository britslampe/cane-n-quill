// filters.js
const caribbeanFilters = {
  regions: [
    'west indies', 'caribbean', 'caribbean area', 'caribbean islands',
    'antilles', 'greater antilles', 'lesser antilles',
    'british west indies', 'french west indies', 'dutch west indies', 'hispaniola',
  ],
  countries: [
    'jamaica', 'haiti', 'cuba', 'trinidad', 'barbados', 'bahamas',
    'belize', 'guyana', 'dominican republic', 'puerto rico', 'grenada',
    'antigua', 'dominica', 'st. kitts', 'saint lucia', 'st. vincent',
    'guadeloupe', 'martinique', 'curacao', 'aruba', 'bonaire',
  ],
  themes: [
    'creole', 'sugarcane', 'sugar plantation', 'slave insurrections',
    'emancipation', 'maroon', 'plantation', 'west indian',
    'caribbean literature', 'afro-caribbean', 'afro-antillean',
  ],
  authors: [
    'brathwaite', 'walcott', 'cesaire', 'glissant', 'rhodes',
    'conrad', 'froude', 'manning', 'rodway', 'haring',
    'exquemelin', 'pinckard', 'tussac', 'mérimée',
  ],
  languages: ['en', 'fr', 'es', 'ht', 'nl', 'pap'],
};

// Flatten for the scrape loop
const allTopicTerms = [...caribbeanFilters.regions, ...caribbeanFilters.countries, ...caribbeanFilters.themes];

// Export consts
module.exports = { caribbeanFilters, allTopicTerms };
