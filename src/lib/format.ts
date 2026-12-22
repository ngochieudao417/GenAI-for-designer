const dtf = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
});
const tf = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
});

export const fmtDateTime = (iso: string) => dtf.format(new Date(iso));
export const fmtTime = (iso: string) => tf.format(new Date(iso));
export const fmtVnd = (v: number) => v.toLocaleString("vi-VN") + " ₫";
export const fmtNum = (v: number, digits = 1) =>
  v.toLocaleString("vi-VN", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
export const fmtHours = (h: number) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return hh > 0 ? `${hh} giờ ${mm} phút` : `${mm} phút`;
};
