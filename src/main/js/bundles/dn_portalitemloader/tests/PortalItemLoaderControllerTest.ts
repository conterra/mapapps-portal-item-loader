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
const sourceId = "PortalLoaderControllerTest";
import { default as PortalItemLoaderController } from "../PortalItemLoaderController";
import { default as PortalItemLoaderModel } from "../PortalItemLoaderModel";

describe(sourceId, function () {
    it("should update type and space filters when the selected portal changes to an ArcGIS portal", async function () {
        const portalItemLoaderController = createPortalItemLoaderController();
        const model = createPortalItemLoaderModel();
        portalItemLoaderController.setModel(model);
        await portalItemLoaderController.changeSelectedPortal("arcgis");
        assert.deepEqual(model.selectedPortalId, "arcgis");
        assert.deepEqual(model.selectedPortalType, "portal");
        assert.deepEqual(model.typeFilter, "all");
        assert.deepEqual(model.spaceFilter, "all");
        assert.deepEqual(model.typeFilters, model.typeFiltersPortal);
        assert.deepEqual(model.spaceFilters, model.spaceFiltersPortal);
    });

    it("should update type and space filters when the selected portal changes to a csw portal", function () {
        const portalItemLoaderController = createPortalItemLoaderController();
        const model = createPortalItemLoaderModel();
        portalItemLoaderController.setModel(model);
        portalItemLoaderController.changeSelectedPortal("copernicus");
        assert.deepEqual(model.selectedPortalId, "copernicus");
        assert.deepEqual(model.selectedPortalType, "csw");
        assert.deepEqual(model.typeFilter, "all");
        assert.deepEqual(model.spaceFilter, "all");
        assert.deepEqual(model.typeFilters, model.typeFiltersCSW);
        assert.deepEqual(model.spaceFilters, model.typeFiltersCSW);
    });

    describe("OGC API Features in CSW records", function () {
        it("should recognize a link with protocol 'OGC API-Features' and offer the collections of the API", function () {
            const items = addCswRecords(`<dc:URI protocol="OGC API-Features" description="landing page">https://ogc-api.geobasis-bb.de/datasets/apotheken</dc:URI>`);
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://ogc-api.geobasis-bb.de/datasets/apotheken/collections");
        });

        it("should recognize a link named 'OGC API - Features (OAF) Landing Page' without protocol", function () {
            const items = addCswRecords(`<dc:URI name="OGC API - Features (OAF) Landing Page">https://api.hamburg.de/datasets/v1/reviere/?f=json</dc:URI>`);
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://api.hamburg.de/datasets/v1/reviere/collections");
        });

        it("should recognize links to single collections without protocol and offer the whole API", function () {
            const items = addCswRecords(
                `<dc:URI name="Aufnahmepunkte">https://gdi-api.krzn.de/kwes_vermessungspunkte/collections/anschlusspunkte</dc:URI>` +
                `<dc:URI name="Grenzpunkte">https://gdi-api.krzn.de/kwes_vermessungspunkte/collections/grenzpunkte/items?f=json</dc:URI>`);
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://gdi-api.krzn.de/kwes_vermessungspunkte/collections");
            assert.isUndefined(items[0].collectionUrl);
        });

        it("should remember the collection of a record that links exactly one collection", function () {
            const items = addCswRecords(
                `<dc:URI description="Gesundheit:Apotheken" protocol="">https://geoportal.saarland.de/spatial-objects/259/collections/Gesundheit:Apotheken</dc:URI>`);
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://geoportal.saarland.de/spatial-objects/259/collections");
            assert.equal(items[0].collectionUrl, "https://geoportal.saarland.de/spatial-objects/259/collections/Gesundheit:Apotheken");
        });

        it("should reduce links to the items of one collection to the collection", function () {
            const items = addCswRecords(
                `<dc:URI name="Items">https://ogc-api.example.com/datasets/test/collections/schulen/items?f=json</dc:URI>` +
                `<dc:URI name="Schulen">https://ogc-api.example.com/datasets/test/collections/schulen</dc:URI>`);
            assert.equal(items[0].collectionUrl, "https://ogc-api.example.com/datasets/test/collections/schulen");
        });

        it("should offer the whole service if the record also links the landing page", function () {
            const items = addCswRecords(
                `<dc:URI protocol="OGC API-Features" description="Startseite">https://ogc-api.nrw.de/inspire-ge-quellenkataster/v1</dc:URI>` +
                `<dc:URI protocol="File for download">https://ogc-api.nrw.de/inspire-ge-quellenkataster/v1/collections/hydrogeological_object_natural/items?f=json&amp;limit=22000</dc:URI>` +
                `<dc:URI>https://ogc-api.nrw.de/inspire-ge-quellenkataster/v1/collections?f=json</dc:URI>`);
            assert.equal(items[0].url, "https://ogc-api.nrw.de/inspire-ge-quellenkataster/v1/collections");
            assert.isUndefined(items[0].collectionUrl);
        });

        it("should add a single collection directly instead of opening the wizard", async function () {
            const controller: any = createPortalItemLoaderController();
            const addedLayers: any[] = [];
            const openedServices: string[] = [];
            controller._addLayerService = { addLayerToMap: async (layer: any) => { addedLayers.push(layer); } };
            controller._loadServiceAdder = { addService: (url: string) => openedServices.push(url) };
            controller._logService = { info: () => undefined, warn: () => undefined };
            controller._mapWidgetModel = { map: {} };
            controller.i18n = { addedToMap: "was added to map" };
            controller.setModel(createPortalItemLoaderModel());
            const item = {
                id: "1", source: "csw", type: "OGC API Features",
                url: "https://example.com/api/collections",
                collectionUrl: "https://example.com/api/collections/schulen"
            };

            await controller.addItemLayerToMap(item);
            assert.deepEqual(addedLayers, [{ type: "OGC_FEATURE", url: "https://example.com/api/collections/schulen" }]);
            assert.deepEqual(openedServices, []);
        });

        it("should recognize a link to the collections of an API without protocol", function () {
            const items = addCswRecords(
                `<dc:URI name="WFS Abgrabungen">https://geoservices.krzn.de/security-proxy/services/wfs_verb_abgrabung</dc:URI>` +
                `<dc:URI name="Landingpage Abgrabungen">https://gdi-api.krzn.de/kvie_abgrabung</dc:URI>` +
                `<dc:URI name="Collections Abgrabungen">https://gdi-api.krzn.de/kvie_abgrabung/collections</dc:URI>`);
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://gdi-api.krzn.de/kvie_abgrabung/collections");
        });

        it("should prefer a WMS link over an OGC API Features link", function () {
            const items = addCswRecords(
                `<dc:URI protocol="OGC API-Features">https://ogc-api.example.com/datasets/test</dc:URI>` +
                `<dc:URI protocol="OGC:WMS">https://example.com/wms</dc:URI>`);
            assert.equal(items[0].type, "WMS");
            assert.equal(items[0].url, "https://example.com/wms");
        });

        it("should prefer an OGC API Features link over a WMS link if the catalog says so", function () {
            const items = addCswRecords(
                `<dc:URI protocol="OGC:WMS">https://example.com/wms</dc:URI>` +
                `<dc:URI description="OGC API - Features (OAF) Landing Page">https://api.hamburg.de/datasets/v1/reviere</dc:URI>`,
                { preferOgcApiFeatures: true });
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, "https://api.hamburg.de/datasets/v1/reviere/collections");
        });

        it("should offer the single collection of a dataset record that also links a WFS if the catalog prefers OGC API Features", function () {
            const api = "https://maps.gelsenkirchen.de/geoserver/infrastrukturdatenbank/ogc/features/v1";
            const items = addCswRecords(
                `<dc:URI protocol="OGC API-Features" description="Trinkwasserbrunnen">${api}/collections/trinkwasserbrunnen</dc:URI>` +
                `<dc:URI protocol="OGC:WFS" name="infrastrukturdatenbank:trinkwasserbrunnen">https://maps.gelsenkirchen.de/geoserver/infrastrukturdatenbank/ows?service=WFS&amp;request=GetCapabilities</dc:URI>` +
                `<dc:URI protocol="WWW:LINK-1.0-http--download">${api}/collections/trinkwasserbrunnen/items?f=json</dc:URI>` +
                `<dc:URI protocol="WWW:LINK-1.0-http--link">https://gdi.gelsenkirchen.de/maps/index.html?serviceURL=${api}/collections/trinkwasserbrunnen</dc:URI>`,
                { preferOgcApiFeatures: true });
            assert.equal(items[0].type, "OGC API Features");
            assert.equal(items[0].url, `${api}/collections`);
            assert.equal(items[0].collectionUrl, `${api}/collections/trinkwasserbrunnen`);
        });

        it("should keep the WMS link if the catalog prefers OGC API Features but the record has none", function () {
            const items = addCswRecords(`<dc:URI protocol="OGC:WMS">https://example.com/wms</dc:URI>`,
                { preferOgcApiFeatures: true });
            assert.equal(items[0].type, "WMS");
            assert.equal(items[0].url, "https://example.com/wms");
        });

        it("should not take an ordinary link for an OGC API Features link", function () {
            const items = addCswRecords(`<dc:URI name="Info">https://example.com/datasets/info.html</dc:URI>`);
            assert.equal(items[0].type, "Kein Dienst");
            assert.isUndefined(items[0].url);
        });
    });
});

function addCswRecords(uris: string, portalSettings: Record<string, unknown> = {}): any[] {
    const controller: any = createPortalItemLoaderController();
    const model = createPortalItemLoaderModel();
    model.portalFilter = "metaver";
    Object.assign(model.portals.find((portal: any) => portal.id === "metaver"), portalSettings);
    model.hideCswContentWithoutService = false;
    controller.setModel(model);
    controller.i18n = { noService: "Kein Dienst" };
    const xml = `<csw:GetRecordsResponse xmlns:csw="http://www.opengis.net/cat/csw/2.0.2"
            xmlns:dc="http://purl.org/dc/elements/1.1/"><csw:SearchResults>
        <csw:Record><dc:identifier>1</dc:identifier><dc:title>Test</dc:title>${uris}</csw:Record>
        </csw:SearchResults></csw:GetRecordsResponse>`;
    const records = new DOMParser().parseFromString(xml, "text/xml").getElementsByTagName("csw:Record");
    controller.addCSWItemsToModel({ total: records.length, results: Array.from(records) });
    return model.portalItems;
}

function createPortalItemLoaderController() {
    return new PortalItemLoaderController();
}

function createPortalItemLoaderModel() {
    const model = new PortalItemLoaderModel();
    model.portals = [
        {
            "id": "arcgis",
            "title": "ArcGIS Online",
            "url": "https://arcgis.com",
            "authMode": "auto",
            "type": "portal",
            "visibleElements": {
                "sortBy": true,
                "typeFilter": true,
                "itemThumbnail": true,
                "serviceType": true,
                "owner": true,
                "views": true,
                "modified": true
            }
        },
        {
            "id": "copernicus",
            "title": "Copernicus",
            "url": "https://sdi.eea.europa.eu/catalogue/copernicus/eng/csw",
            "type": "csw",
            "visibleElements": {
                "sortBy": true,
                "typeFilter": true,
                "itemThumbnail": true,
                "serviceType": true,
                "owner": true,
                "views": true,
                "modified": true
            }
        },
        {
            "id": "metaver",
            "title": "MetaVer",
            "url": "https://metaver.de/csw",
            "type": "csw",
            "filter": "<ogc:PropertyIsEqualTo><ogc:PropertyName>dc:type</ogc:PropertyName><ogc:Literal>service</ogc:Literal></ogc:PropertyIsEqualTo>",
            "itemPageUrl": "https://metaver.de/trefferanzeige?docuuid={id}",
            "visibleElements": {
                "sortBy": false,
                "typeFilter": false,
                "itemThumbnail": false,
                "serviceType": true,
                "owner": true,
                "views": true,
                "modified": true
            }
        }
    ];
    return model;
}
