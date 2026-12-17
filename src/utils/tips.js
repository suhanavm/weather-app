export function getClothingTip(weather) {
  const temp = weather?.main?.feels_like
  if (!Number.isFinite(temp)) return null

  if (temp >= 30) {
    return {
      title: 'Light and breathable',
      detail:
        'Shorts, a t-shirt, sunglasses, and water. Seek shade during the hottest hours.',
    }
  }
  if (temp >= 23) {
    return {
      title: 'Warm-weather clothes',
      detail: 'A t-shirt with light trousers or a skirt should be comfortable.',
    }
  }
  if (temp >= 15) {
    return {
      title: 'A light layer',
      detail:
        'Long sleeves, jeans, and a light jacket in case it cools down later.',
    }
  }
  if (temp >= 7) {
    return {
      title: 'Warm layers',
      detail: 'A sweater or jacket, long trousers, and closed shoes.',
    }
  }
  if (temp >= 0) {
    return {
      title: 'Bundle up',
      detail: 'A warm coat, scarf, and insulated shoes are a good idea.',
    }
  }
  return {
    title: 'Cold-weather gear',
    detail: 'Heavy coat, gloves, hat, and warm boots.',
  }
}

export function getUmbrellaTip(weather, hourlyForecast) {
  const items = Array.isArray(hourlyForecast) ? hourlyForecast : []
  const maxRainChance = items.reduce(
    (max, item) => Math.max(max, Number.isFinite(item.pop) ? item.pop : 0),
    0,
  )
  const conditionId = weather?.weather?.[0]?.id
  const isRainingNow =
    Number.isFinite(conditionId) &&
    ((conditionId >= 300 && conditionId < 400) ||
      (conditionId >= 500 && conditionId < 600))

  if (isRainingNow) {
    return {
      title: 'Umbrella needed',
      detail: 'It is raining now. Take an umbrella or rain jacket.',
    }
  }
  if (maxRainChance >= 50) {
    return {
      title: 'Umbrella needed',
      detail: `Rain is likely in the next 24 hours (up to ${maxRainChance}%).`,
    }
  }
  if (maxRainChance >= 25) {
    return {
      title: 'Maybe pack an umbrella',
      detail: `There is a ${maxRainChance}% chance of rain in the next 24 hours.`,
    }
  }
  return {
    title: 'No umbrella needed',
    detail: 'Rain is unlikely in the next 24 hours.',
  }
}
