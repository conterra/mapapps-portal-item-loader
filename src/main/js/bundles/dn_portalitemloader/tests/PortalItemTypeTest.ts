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

import { assert } from "chai";
import { getPortalItemType, getPortalItemTexts } from "../PortalItemType";
import { PortalItem } from "../api";
import de from "../nls/de/bundle";

const i18n = de.ui;

const service: PortalItem = {
    id: "1", source: "csw", type: "OGC API Features",
    url: "https://example.com/api/collections"
};

const dataset: PortalItem = {
    ...service,
    collectionUrl: "https://example.com/api/collections/schulen"
};

describe("PortalItemType", function () {
    it("should mark a CSW record with a single collection as dataset", function () {
        assert.equal(getPortalItemType(dataset), "dataset");
        assert.deepEqual(getPortalItemTexts(dataset, i18n), {
            itemTypeLabel: "Datensatz",
            itemTypeIcon: "layers",
            itemTypeTooltip: "Fügt nur diesen Datensatz hinzu",
            addToMapTooltip: "Datensatz zur Karte hinzufügen",
            addToMapAdvancedTooltip: "Gesamten Dienst im Assistenten öffnen"
        });
    });

    it("should mark a CSW record without a single collection as service", function () {
        assert.equal(getPortalItemType(service), "service");
        assert.deepEqual(getPortalItemTexts(service, i18n), {
            itemTypeLabel: "Dienst",
            itemTypeIcon: "dns",
            itemTypeTooltip: "Fügt den gesamten Dienst hinzu",
            addToMapTooltip: "Dienst zur Karte hinzufügen",
            addToMapAdvancedTooltip: "Erweitertes zur Karte hinzufügen"
        });
    });

    it("should not mark CSW records without a service", function () {
        const item: PortalItem = { id: "1", source: "csw", type: "Kein Dienst" };
        assert.isUndefined(getPortalItemType(item));
        assert.isUndefined(getPortalItemTexts(item, i18n).itemTypeLabel);
    });

    it("should not mark ArcGIS portal items", function () {
        const item: PortalItem = { id: "1", source: "portal", type: "Feature Service", url: "https://example.com/FeatureServer" };
        assert.isUndefined(getPortalItemType(item));
        assert.deepEqual(getPortalItemTexts(item, i18n), {
            addToMapTooltip: "Zur Karte hinzufügen",
            addToMapAdvancedTooltip: "Erweitertes zur Karte hinzufügen"
        });
    });
});
