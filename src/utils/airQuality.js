const AIR_QUALITY_INFO = {
  1: {
    label: 'Good',
    shortLabel: 'Good',
    description:
      'Air quality is satisfactory and poses little or no risk to most people.',
    badgeClass:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
    borderClass:
      'border-emerald-200 dark:border-emerald-800/60',
  },
  2: {
    label: 'Fair',
    shortLabel: 'Fair',
    description:
      'Air quality is acceptable. Unusually sensitive people may notice mild effects.',
    badgeClass:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-200',
    borderClass: 'border-yellow-200 dark:border-yellow-800/60',
  },
  3: {
    label: 'Moderate',
    shortLabel: 'Moderate',
    description:
      'Sensitive groups may feel effects. Consider limiting long outdoor exertion.',
    badgeClass:
      'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200',
    borderClass: 'border-orange-200 dark:border-orange-800/60',
  },
  4: {
    label: 'Poor',
    shortLabel: 'Poor',
    description:
      'Health effects may be felt by everyone. Reduce prolonged outdoor activity.',
    badgeClass: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200',
    borderClass: 'border-red-200 dark:border-red-800/60',
  },
  5: {
    label: 'Very poor',
    shortLabel: 'Very poor',
    description:
      'Serious health risk. Avoid outdoor exertion and keep windows closed if possible.',
    badgeClass:
      'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200',
    borderClass: 'border-purple-200 dark:border-purple-800/60',
  },
}

export const AIR_QUALITY_SCALE = [1, 2, 3, 4, 5].map(
  (aqi) => AIR_QUALITY_INFO[aqi],
)

export function getAirQualityInfo(aqi) {
  const numeric = Number(aqi)
  return (
    AIR_QUALITY_INFO[numeric] ?? {
      label: 'Unknown',
      shortLabel: 'Unknown',
      description: 'Air quality information is not available for this location.',
      badgeClass:
        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      borderClass: 'border-slate-200 dark:border-slate-700',
    }
  )
}
