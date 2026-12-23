///
/// Copyright (C) 2024-2026 con terra GmbH (info@conterra.de)
///
/// Licensed under the Apache License, Version 2.0 (the "License");
/// you may not use this file except in compliance with the License.
/// You may obtain a copy of the License at
///
///         http://www.apache.org/licenses/LICENSE-2.0
///
/// Unless required by applicable law or agreed to in writing, software
/// distributed under the License is distributed on an "AS IS" BASIS,
/// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
/// See the License for the specific language governing permissions and
/// limitations under the License.
///

import { PortalItem } from "./api";
import { type Messages } from "./nls/bundle";

export type PortalItemType = "dataset" | "service";

export interface PortalItemTexts {
    itemTypeLabel?: string,
    itemTypeIcon?: string,
    itemTypeTooltip?: string,
    addToMapTooltip: string,
    addToMapAdvancedTooltip: string
}

const ITEM_TYPE_ICONS: Record<PortalItemType, string> = {
    dataset: "layers",
    service: "dns"
};

export function getPortalItemType(item: PortalItem): PortalItemType | undefined {
    if (item.source !== "csw" || !item.url) {
        return undefined;
    }
    return item.collectionUrl ? "dataset" : "service";
}

export function getPortalItemTexts(item: PortalItem, i18n: Messages["ui"]): PortalItemTexts {
    const itemType = getPortalItemType(item);
    if (!itemType) {
        return {
            addToMapTooltip: i18n.addToMap,
            addToMapAdvancedTooltip: i18n.addToMapAdvanced
        };
    }
    return {
        itemTypeLabel: i18n.itemTypes[itemType],
        itemTypeIcon: ITEM_TYPE_ICONS[itemType],
        itemTypeTooltip: i18n.itemTypeTooltips[itemType],
        addToMapTooltip: itemType === "dataset" ? i18n.addDatasetToMap : i18n.addServiceToMap,
        addToMapAdvancedTooltip: itemType === "dataset" ? i18n.addServiceOfDatasetAdvanced : i18n.addToMapAdvanced
    };
}
