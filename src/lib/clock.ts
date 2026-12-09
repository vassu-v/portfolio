// Kolkata time in the footer (#clk), refreshed every 15 s.
export const kolkataTime = (d = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(d)

export function startClock(el: HTMLElement | null = document.getElementById('clk')): void {
  const tick = () => { const c = el ?? document.getElementById('clk'); if (c) c.textContent = kolkataTime() }
  tick(); setInterval(tick, 15000)
}
