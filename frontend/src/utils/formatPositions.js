const positionPluralRules = new Intl.PluralRules('ru-RU')
const positionForms = {
  accusative: { one: 'позицию', few: 'позиции', many: 'позиций', other: 'позиции' },
  genitive: { one: 'позиции', few: 'позиций', many: 'позиций', other: 'позиции' },
}

export function formatPositions(count, grammaticalCase) {
  return count + ' ' + positionForms[grammaticalCase][positionPluralRules.select(count)]
}
