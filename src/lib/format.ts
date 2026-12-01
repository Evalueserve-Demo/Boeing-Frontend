const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
export const formatUpdated = (iso: string) => `Updated ${timeFmt.format(new Date(iso))} UTC`;
export const formatPercent = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
