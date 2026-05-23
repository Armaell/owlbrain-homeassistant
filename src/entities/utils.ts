export function getDomain(entityId: string): string {
	return entityId.split(".")[0]
}
