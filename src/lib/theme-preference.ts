export function shouldUseDarkTheme(savedTheme: string | null): boolean {
  return savedTheme !== "light";
}
