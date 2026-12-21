// useful function for getting nested property of objects.
export default function getProperty(obj, path, defaultValue = undefined) {
  const travel = (regexp) =>
    String.prototype.split
      .call(path, regexp)
      .filter(Boolean)
      .reduce(
        (res, key) => (res !== null && res !== undefined ? res[key] : res),
        obj
      )
  const result = travel(/[,[\]]+?/) || travel(/[,[\].]+?/)
  if (
    typeof result === 'number' ||
    typeof result === 'boolean' ||
    typeof result === 'bigint'
  ) {
    return String(result)
  }
  return !result || result === obj ? defaultValue : result
}
