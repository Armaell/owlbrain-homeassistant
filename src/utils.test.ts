// retryWithExponentialBackoff.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { retryWithExponentialBackoff } from "./utils"

describe("retryWithExponentialBackoff", () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it("calls fn once and returns when shouldContinue returns false immediately", async () => {
		const fn = vi.fn().mockResolvedValue("result")
		const shouldContinue = vi.fn().mockReturnValue(false)

		const promise = retryWithExponentialBackoff(fn, { shouldContinue })
		const result = await promise

		expect(fn).toHaveBeenCalledTimes(1)
		expect(shouldContinue).toHaveBeenCalledTimes(1)
		expect(result).toBe("result")
	})

	it("retries with exponential backoff until shouldContinue returns false", async () => {
		const fn = vi
			.fn()
			.mockResolvedValueOnce("first")
			.mockResolvedValueOnce("second")
			.mockResolvedValueOnce("third")

		const shouldContinue = vi
			.fn()
			// after first call -> continue
			.mockReturnValueOnce(true)
			// after first delay -> continue
			.mockReturnValueOnce(true)
			// after second call -> continue
			.mockReturnValueOnce(true)
			// after second delay -> continue
			.mockReturnValueOnce(true)
			// after third call -> stop
			.mockReturnValueOnce(false)

		const promise = retryWithExponentialBackoff(fn, {
			initialDelay: 500,
			maxDelay: 30_000,
			shouldContinue
		})

		// first call happens immediately
		expect(fn).toHaveBeenCalledTimes(1)

		// wait for first delay (500ms)
		await vi.advanceTimersByTimeAsync(500)
		expect(fn).toHaveBeenCalledTimes(2)

		// wait for second delay (1000ms)
		await vi.advanceTimersByTimeAsync(1000)
		expect(fn).toHaveBeenCalledTimes(3)

		const result = await promise
		expect(result).toBe("third")

		expect(shouldContinue).toHaveBeenCalledTimes(5)
	})

	it("caps delay at maxDelay", async () => {
		const fn = vi.fn().mockResolvedValue("value")

		const shouldContinue = vi
			.fn()
			// after 1st call -> continue
			.mockReturnValueOnce(true)
			// after 1st delay -> continue
			.mockReturnValueOnce(true)
			// after 2nd call -> continue
			.mockReturnValueOnce(true)
			// after 2nd delay -> continue
			.mockReturnValueOnce(true)
			// after 3rd call -> continue
			.mockReturnValueOnce(true)
			// after 3rd delay -> continue
			.mockReturnValueOnce(true)
			// after 4th call -> stop
			.mockReturnValueOnce(false)

		const initialDelay = 10_000
		const maxDelay = 15_000

		const promise = retryWithExponentialBackoff(fn, {
			initialDelay,
			maxDelay,
			shouldContinue
		})

		// initial call
		expect(fn).toHaveBeenCalledTimes(1)

		// 1st delay: 10_000
		await vi.advanceTimersByTimeAsync(10_000)
		expect(fn).toHaveBeenCalledTimes(2)

		// 2nd delay: min(20_000, 15_000) = 15_000
		await vi.advanceTimersByTimeAsync(15_000)
		expect(fn).toHaveBeenCalledTimes(3)

		// 3rd delay: still capped at 15_000
		await vi.advanceTimersByTimeAsync(15_000)
		expect(fn).toHaveBeenCalledTimes(4)

		const result = await promise
		expect(result).toBe("value")
	})
})
