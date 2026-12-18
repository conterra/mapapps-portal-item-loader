///
/// Copyright (C) 2025 con terra GmbH (info@conterra.de)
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

/*
 * Finds OGC API Features services in the links (dc:URI) of CSW records.
 *
 * Catalogs mark these links inconsistently, e.g.:
 * - protocol "OGC API-Features" on a landing page or on a single collection (GDI-DE)
 * - no protocol, but a description like "OGC API - Features (OAF) Landing Page" (MetaVer, Hamburg)
 * - no protocol and no label, only a URL ".../collections/{collectionId}" (MetaVer, Saarland)
 * A link therefore counts as OGC API Features link if it is labelled as such or if its path contains "collections".
 */

export interface OgcApiFeaturesService {
    /** ".../collections" of the service: sdi_loadservice offers all its collections. */
    serviceUrl: string,
    /** ".../collections/{collectionId}", if the record describes exactly one collection of the service. */
    collectionUrl?: string
}

interface OgcApiFeaturesLink {
    labelled: boolean,
    /** The link URL, reduced to the landing page of the service. */
    landingPage: URL,
    collectionId?: string
}

export function findOgcApiFeaturesService(links: Element[]): OgcApiFeaturesService | undefined {
    const ogcApiLinks = links.map(parseLink).filter((link): link is OgcApiFeaturesLink => !!link);
    if (!ogcApiLinks.length) {
        return undefined;
    }
    // A labelled link names the service more reliably than a link that only contains "collections".
    const mainLink = ogcApiLinks.find((link) => link.labelled) ?? ogcApiLinks[0];
    const service: OgcApiFeaturesService = { serviceUrl: withPath(mainLink.landingPage, ["collections"], true) };

    // The record describes a single collection only if all its OGC API links point to the same collection.
    // A link to the landing page or to ".../collections" means the record describes the whole service.
    const linkedTargets = new Set(ogcApiLinks.map((link) => withPath(link.landingPage, ["collections", link.collectionId ?? ""])));
    if (mainLink.collectionId && linkedTargets.size === 1) {
        service.collectionUrl = withPath(mainLink.landingPage, ["collections", mainLink.collectionId]);
    }
    return service;
}

function parseLink(link: Element): OgcApiFeaturesLink | undefined {
    let url: URL;
    try {
        url = new URL((link.textContent ?? "").trim());
    } catch {
        return undefined;
    }
    const labelled = isLabelledAsOgcApiFeatures(link);
    const pathSegments = url.pathname.split("/").filter((segment) => segment !== "");
    const collectionsIndex = pathSegments.findIndex((segment) => segment.toLowerCase() === "collections");
    if (!labelled && collectionsIndex === -1) {
        return undefined;
    }
    const landingPage = new URL(url.toString());
    landingPage.pathname = (collectionsIndex > -1 ? pathSegments.slice(0, collectionsIndex) : pathSegments).join("/");
    return {
        labelled,
        landingPage,
        collectionId: collectionsIndex > -1 ? pathSegments[collectionsIndex + 1] : undefined
    };
}

/**
 * Checks protocol, name and description of a link for spellings like
 * "OGC API-Features", "OGC API - Features", "OGC:API-Features", "OAF" or "OAPIF".
 */
function isLabelledAsOgcApiFeatures(link: Element): boolean {
    return ["protocol", "name", "description"].some((attribute) => {
        const label = (link.getAttribute(attribute) ?? "").toLowerCase();
        const words = label.split(/[^a-z]+/);
        return label.replace(/[^a-z]/g, "").includes("ogcapifeatures") || words.includes("oaf") || words.includes("oapif");
    });
}

/**
 * Appends path segments to a landing page. Query parameters are dropped, except for the service URL,
 * where only "f" is dropped, so that parameters like API keys are kept.
 */
function withPath(landingPage: URL, segments: string[], keepQuery = false): string {
    const url = new URL(landingPage.toString());
    const landingPageSegments = url.pathname.split("/").filter((segment) => segment !== "");
    url.pathname = [...landingPageSegments, ...segments.filter((segment) => segment !== "")].join("/");
    if (keepQuery) {
        url.searchParams.delete("f");
    } else {
        url.search = "";
    }
    url.hash = "";
    return url.toString();
}
