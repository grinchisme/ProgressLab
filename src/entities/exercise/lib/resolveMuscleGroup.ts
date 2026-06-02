const includesAny = (value: string, keywords: string[]) =>
  keywords.some((keyword) => value.includes(keyword));

export const resolveMuscleGroup = (exerciseName: string): string => {
  const normalized = exerciseName.trim().toLowerCase();
  if (!normalized) return "Другое";

  // ===== 1. НОГИ (специфичные) =====
  if (includesAny(normalized, ["жим ног", "leg press"])) return "Ноги";

  // ===== 2. ПЛЕЧЕВЫЕ ЖИМЫ (приоритет ДО груди) =====
  if (
    includesAny(normalized, [
      "жим сидя",
      "жим стоя",
      "армейский",
      "overhead",
      "shoulder press",
      "жим над головой",
    ])
  )
    return "Плечи";

  // ===== 3. ПЛЕЧИ (изоляция) =====
  if (
    includesAny(normalized, [
      "дельт",
      "разведение",
      "подъемы гантелей в стороны",
      "в стороны",
      "lateral raise",
      "front raise",
    ])
  )
    return "Плечи";

  // ===== 4. ПРЕСС =====
  if (
    includesAny(normalized, [
      "пресс",
      "подъемы ног",
      "подъем ног",
      "в висе",
      "скруч",
      "plank",
      "abs",
    ])
  )
    return "Пресс";

  // ===== 5. ТРИЦЕПС =====
  if (
    includesAny(normalized, [
      "узким хватом",
      "французский",
      "разгибание",
      "extension",
      "трицепс",
    ])
  )
    return "Трицепс";

  // ===== 6. БИЦЕПС =====
  if (includesAny(normalized, ["бицепс", "сгибание", "curl"])) return "Бицепс";

  // ===== 7. СПИНА =====
  if (
    includesAny(normalized, [
      "тяга",
      "pull",
      "row",
      "подтяг",
      "lat",
      "греб",
      "шраг",
      "hyperextension",
    ])
  )
    return "Спина";

  // ===== 8. НОГИ (общие) =====
  if (
    includesAny(normalized, [
      "присед",
      "squat",
      "выпад",
      "болгар",
      "икры",
      "calf",
      "бедро",
      "hip thrust",
      "станов",
    ])
  )
    return "Ноги";

  // ===== 9. ГРУДЬ (ПОСЛЕДНЕЕ, чтобы не ломать плечи) =====
  if (
    includesAny(normalized, [
      "жим",
      "bench",
      "chest",
      "pec",
      "бабоч",
      "кроссовер",
      "разводка",
      "отжим",
    ])
  )
    return "Грудь";

  return "Другое";
};
