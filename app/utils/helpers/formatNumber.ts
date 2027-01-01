const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1
})

/** 999, 1.5K, 1.2M */
const formatNumber = (num: number) => compact.format(num)

export default {
  formatNumber
}
