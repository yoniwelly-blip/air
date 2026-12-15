export type AirlineLookup = {
  id: string;
  code?: string;
  name?: string;
  status: boolean;
};

/**
 * Builds sorted airline options for filter dropdowns, including any historical
 * codes present on existing records even if deactivated or removed from Settings.
 */
export function getAirlineFilterOptions(
  airlines: AirlineLookup[],
  records: Array<{ airlineCode?: string | null }>
): Array<{ code: string; label: string }> {
  const byCode = new Map<string, string>();
  for (const a of airlines) {
    const code = a.code?.trim().toUpperCase();
    if (code) {
      byCode.set(code, a.name ? `${code} (${a.name})` : code);
    }
  }
  for (const r of records) {
    const code = r.airlineCode?.trim().toUpperCase();
    if (code && !byCode.has(code)) {
      byCode.set(code, code);
    }
  }
  return Array.from(byCode.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([code, label]) => ({ code, label }));
}

/**
 * Builds sorted active airline options for record creation/edit forms, preserving
 * the record's current airline code if it is inactive or was removed.
 */
export function getAirlineFormOptions(
  airlines: AirlineLookup[],
  currentCode?: string
): Array<{ code: string; label: string }> {
  const active = airlines
    .filter((a) => a.status && a.code)
    .map((a) => {
      const code = a.code!.trim().toUpperCase();
      return { code, label: a.name ? `${code} (${a.name})` : code };
    });

  const normalizedCurrent = currentCode?.trim().toUpperCase();
  if (normalizedCurrent && !active.some((a) => a.code === normalizedCurrent)) {
    const existing = airlines.find(
      (a) => a.code?.trim().toUpperCase() === normalizedCurrent
    );
    active.push({
      code: normalizedCurrent,
      label: existing?.name
        ? `${normalizedCurrent} (${existing.name})`
        : normalizedCurrent,
    });
  }

  return active.sort((a, b) => a.code.localeCompare(b.code));
}

export function getDefaultAirlineCode(airlines: AirlineLookup[]): string {
  return (
    airlines.find((a) => a.status && a.code?.toUpperCase() === "ET")?.code ||
    airlines.find((a) => a.status && a.code)?.code ||
    "ET"
  );
}
