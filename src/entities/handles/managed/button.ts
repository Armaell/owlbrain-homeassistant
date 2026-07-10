import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
import { ButtonEntity } from "../single/button"
import { ManagedEntity } from "./base-mixin"

type OnManagedButtonEntityData = {}

export type OwlManagedButtonEntityActionEvent =
	OwlManagedEntityActionEvent<OnManagedButtonEntityData>
export type OnManagedButtonEntityActionReturn =
	OnManagedEntityActionReturn<OnManagedButtonEntityData>

export function managedButtonEntity(
	ref: string | EntityRef | any
): ManagedButton {
	return new ManagedButton(resolveEntityRef(ref))
}

export class ManagedButton extends ManagedEntity<typeof ButtonEntity>(
	ButtonEntity
) {}
