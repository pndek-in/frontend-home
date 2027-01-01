/** 1.5K and 1.2M in English; 1,5 rb and 1,2 jt in Indonesian, where M means billion */
const formatNumber = (num: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(num)

export default {
  formatNumber
}
