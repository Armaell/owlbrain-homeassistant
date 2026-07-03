export interface BackoffOptions {
	/** Initial delay before the first retry (in ms) **/
	initialDelay?: number
	/** Maximum delay between retries (in ms) */
	maxDelay?: number
	/** Called after each attempt; returning false stops the loop */
	shouldContinue: () => boolean
}

/**
 * Repeatedly executes an async function using exponential backoff between attempts.
 *
 * @returns The last value returned by the function once the retry loop ends.
 */
export async function retryWithExponentialBackoff<T>(
	fn: () => Promise<T>,
	{ initialDelay = 500, maxDelay = 30_000, shouldContinue }: BackoffOptions
): Promise<T> {
	let delay = initialDelay

	while (true) {
		const returned = await fn()
		if (!shouldContinue()) return returned

		await new Promise((resolve) => setTimeout(resolve, delay))
		delay = Math.min(delay * 2, maxDelay)

		if (!shouldContinue()) return returned
	}
}
