const aliases = {
  bench: ['平板卧推'],
  row: ['坐姿划船', '绳索划船', 'cable row'],
  rdl: ['罗马尼亚硬拉', 'RDL'],
  press: ['肩推', '哑铃肩推', 'shoulder press'],
  pulldown: ['下拉', '高位下拉', 'lat pull down'],
  plank: ['平板支撑', '肘撑'],
  triceps: ['三头下压', '绳索下压'],
  raise: ['侧平举'],
  calf: ['站姿提踵', '提踵'],
};
const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase().trim().replace(/\s+/g, ' ');
export function matchesExerciseSearch(exercise, query, translatedName = exercise.name) {
  const terms = normalize(query).split(' ').filter(Boolean);
  const text = normalize([exercise.name, exercise.englishName || "", translatedName, ...(exercise.primaryMuscles || []), ...(exercise.aliases || []), ...(aliases[exercise.id] || [])].join(' '));
  return terms.every(term => text.includes(term));
}
