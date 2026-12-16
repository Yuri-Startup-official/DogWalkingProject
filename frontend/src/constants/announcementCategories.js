export const ANNOUNCEMENT_CATEGORIES = [
  { code: 'lost_found', label: 'Потерян/найден', icon: 'megaphone', color: '#e3f2fd', textColor: '#1565c0' },
  { code: 'adoption', label: 'Ищу дом', icon: 'home', color: '#f3e5f5', textColor: '#6a1b9a' },
  { code: 'flea_market', label: 'Барахолка', icon: 'tag', color: '#fff3e0', textColor: '#ef6c00' },
  { code: 'charity', label: 'Благотворительность', icon: 'gift', color: '#e8f5e9', textColor: '#2e7d32' },
  { code: 'other', label: 'Другое', icon: 'dots', color: '#f5f5f5', textColor: '#616161' },
];

export const getCategory = (code) =>
  ANNOUNCEMENT_CATEGORIES.find(c => c.code === code) ||
  ANNOUNCEMENT_CATEGORIES[ANNOUNCEMENT_CATEGORIES.length - 1];