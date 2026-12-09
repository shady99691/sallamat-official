/** تواريخ بالشكل اللي الكاليندر والـ API بيستخدموه */

const pad = (n: number) => String(n).padStart(2, '0');

/** النهارده + offset أيام ➜ "YYYY-MM-DD" (بتوقيت الجهاز) */
export function isoDay(offset = 0): string {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** النهارده + offset أيام ➜ "DD/MM/YYYY" (زي ما بيظهر في كروت السجل) */
export function uiDay(offset = 0): string {
    const [y, m, d] = isoDay(offset).split('-');
    return `${d}/${m}/${y}`;
}

/** يومين في الشهر اللي فات ➜ ["YYYY-MM-DD", "YYYY-MM-DD"] */
export function previousMonthDays(fromDay: number, toDay: number): [string, string] {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 1);
    const prefix = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    return [`${prefix}-${pad(fromDay)}`, `${prefix}-${pad(toDay)}`];
}
