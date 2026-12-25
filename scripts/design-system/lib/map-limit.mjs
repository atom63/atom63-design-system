/**
 * Runs `task` over `items`, at most `limit` at a time. After a failure it starts
 * no new task, lets the running ones finish, and then throws the first error.
 */
export async function mapLimit(items, limit, task) {
  const queue = [...items]
  const errors = []
  const worker = async () => {
    while (queue.length > 0 && errors.length === 0) {
      try {
        await task(queue.shift())
      } catch (error) {
        errors.push(error)
      }
    }
  }
  await Promise.all(Array.from({ length: limit }, worker))
  if (errors.length > 0) throw errors[0]
}
